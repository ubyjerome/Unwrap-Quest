import { randomInt } from "node:crypto";
import {
  generateJoinCode,
  getNextUnlockAt,
  getUnlockedThrough,
  JOIN_CODE_ALPHABET,
  type Completion,
  type Group,
  type GroupDetails,
  type GroupMember,
  type GroupSummary,
  type LeaderboardEntry,
  type Membership,
} from "@xmas/shared";
import { AppError, DuplicateKeyError } from "../lib/errors.js";
import { createId } from "../lib/ids.js";
import { validateGroupName, validateJoinCode } from "../lib/validation.js";
import type { Repositories } from "../repositories/types.js";

export interface GroupServiceOptions {
  devUnlockAll: boolean;
  now: () => Date;
}

interface MemberStats {
  member: GroupMember;
  completions: Completion[];
}

function totalPoints(completions: Completion[]): number {
  return completions.reduce((total, completion) => total + completion.points, 0);
}

function buildStats(
  memberships: Membership[],
  usersById: Map<string, { id: string; username: string }>,
  completions: Completion[],
): MemberStats[] {
  return memberships
    .map((membership) => {
      const user = usersById.get(membership.userId);
      if (!user) {
        return null;
      }

      const memberCompletions = completions.filter(
        (completion) => completion.userId === membership.userId,
      );

      return {
        member: {
          id: user.id,
          username: user.username,
          points: totalPoints(memberCompletions),
          completedDays: memberCompletions.length,
          joinedAt: membership.joinedAt,
        },
        completions: memberCompletions,
      };
    })
    .filter((stats): stats is MemberStats => Boolean(stats));
}

export class GroupService {
  constructor(
    private readonly repositories: Repositories,
    private readonly options: GroupServiceOptions,
  ) {}

  async createGroup(userId: string, input: { name?: unknown }): Promise<Group> {
    const name = validateGroupName(input.name);

    let group: Group | null = null;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const joinCode = generateJoinCode(
        () => randomInt(0, JOIN_CODE_ALPHABET.length) / JOIN_CODE_ALPHABET.length,
      );

      try {
        group = await this.repositories.groups.create({
          id: createId(),
          name,
          joinCode,
          createdBy: userId,
          createdAt: this.options.now().toISOString(),
        });
        break;
      } catch (error) {
        if (!(error instanceof DuplicateKeyError) || error.context !== "joinCode") {
          throw error;
        }
      }
    }

    if (!group) {
      throw new AppError(
        500,
        "JOIN_CODE_GENERATION_FAILED",
        "Could not create a join code. Please try again.",
      );
    }

    await this.repositories.memberships.create({
      userId,
      groupId: group.id,
      joinedAt: this.options.now().toISOString(),
    });

    return group;
  }

  async joinGroup(userId: string, input: { code?: unknown }): Promise<Group> {
    const joinCode = validateJoinCode(input.code);
    const group = await this.repositories.groups.findByJoinCode(joinCode);

    if (!group) {
      throw new AppError(404, "UNKNOWN_JOIN_CODE", "That join code does not match a group.");
    }

    const existing = await this.repositories.memberships.findByUserAndGroup(
      userId,
      group.id,
    );

    if (!existing) {
      try {
        await this.repositories.memberships.create({
          userId,
          groupId: group.id,
          joinedAt: this.options.now().toISOString(),
        });
      } catch (error) {
        if (!(error instanceof DuplicateKeyError)) {
          throw error;
        }
      }
    }

    return group;
  }

  async listGroups(userId: string): Promise<GroupSummary[]> {
    const memberships = await this.repositories.memberships.listByUser(userId);
    memberships.sort((left, right) => left.joinedAt.localeCompare(right.joinedAt));

    const groups = await this.repositories.groups.listByIds(
      memberships.map((membership) => membership.groupId),
    );
    const groupsById = new Map(groups.map((group) => [group.id, group]));

    const summaries = await Promise.all(
      memberships.map(async (membership): Promise<GroupSummary | null> => {
        const group = groupsById.get(membership.groupId);
        if (!group) {
          return null;
        }

        const [groupMemberships, userCompletions] = await Promise.all([
          this.repositories.memberships.listByGroup(group.id),
          this.repositories.completions.listByUserAndGroup(userId, group.id),
        ]);

        return {
          id: group.id,
          name: group.name,
          joinCode: group.joinCode,
          memberCount: groupMemberships.length,
          points: totalPoints(userCompletions),
          completedDays: userCompletions.length,
          createdAt: group.createdAt,
        };
      }),
    );

    return summaries.filter((summary): summary is GroupSummary => Boolean(summary));
  }

  async getGroupDetails(userId: string, groupId: string): Promise<GroupDetails> {
    const group = await this.requireGroup(groupId);
    await this.requireMembership(userId, groupId);

    const [memberships, completions] = await Promise.all([
      this.repositories.memberships.listByGroup(groupId),
      this.repositories.completions.listByGroup(groupId),
    ]);

    memberships.sort((left, right) => left.joinedAt.localeCompare(right.joinedAt));

    const users = await this.repositories.users.listByIds(
      memberships.map((membership) => membership.userId),
    );
    const usersById = new Map(users.map((user) => [user.id, user]));
    const stats = buildStats(memberships, usersById, completions);
    const userCompletions = completions
      .filter((completion) => completion.userId === userId)
      .sort((left, right) => left.day - right.day);
    const now = this.options.now();

    return {
      group,
      members: stats.map((entry) => entry.member),
      completions: userCompletions,
      unlockedThrough: getUnlockedThrough(now, this.options.devUnlockAll),
      serverTime: now.toISOString(),
      nextUnlockAt: this.options.devUnlockAll ? null : getNextUnlockAt(now),
    };
  }

  async getLeaderboard(userId: string, groupId: string): Promise<LeaderboardEntry[]> {
    await this.requireGroup(groupId);
    await this.requireMembership(userId, groupId);

    const [memberships, completions] = await Promise.all([
      this.repositories.memberships.listByGroup(groupId),
      this.repositories.completions.listByGroup(groupId),
    ]);

    const users = await this.repositories.users.listByIds(
      memberships.map((membership) => membership.userId),
    );
    const usersById = new Map(users.map((user) => [user.id, user]));
    const stats = buildStats(memberships, usersById, completions);

    return stats
      .map((entry) => entry.member)
      .sort((left, right) => {
        if (right.points !== left.points) {
          return right.points - left.points;
        }
        if (right.completedDays !== left.completedDays) {
          return right.completedDays - left.completedDays;
        }
        return left.username.localeCompare(right.username);
      })
      .map((member, index) => ({
        rank: index + 1,
        userId: member.id,
        username: member.username,
        points: member.points,
        completedDays: member.completedDays,
        isCurrentUser: member.id === userId,
      }));
  }

  async requireMembership(userId: string, groupId: string): Promise<Membership> {
    const membership = await this.repositories.memberships.findByUserAndGroup(
      userId,
      groupId,
    );

    if (!membership) {
      throw new AppError(403, "FORBIDDEN", "You are not a member of this group.");
    }

    return membership;
  }

  async requireGroup(groupId: string): Promise<Group> {
    const group = await this.repositories.groups.findById(groupId);
    if (!group) {
      throw new AppError(404, "GROUP_NOT_FOUND", "That group could not be found.");
    }
    return group;
  }
}
