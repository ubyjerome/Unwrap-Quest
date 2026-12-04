import type { Completion, Group, Membership, Session, User } from "@xmas/shared";
import { DuplicateKeyError } from "../../lib/errors.js";
import type {
  CompletionRepository,
  GroupRepository,
  MembershipRepository,
  Repositories,
  RepositoryBundle,
  SessionRepository,
  UserRepository,
} from "../types.js";

function copy<T>(value: T): T {
  return structuredClone(value);
}

export function createMemoryRepositories(): RepositoryBundle {
  const users = new Map<string, User>();
  const usernames = new Map<string, string>();
  const sessions = new Map<string, Session>();
  const groups = new Map<string, Group>();
  const joinCodes = new Map<string, string>();
  const memberships = new Map<string, Membership>();
  const completions = new Map<string, Completion>();

  const userRepository: UserRepository = {
    async create(user) {
      if (usernames.has(user.username)) {
        throw new DuplicateKeyError("username");
      }
      users.set(user.id, copy(user));
      usernames.set(user.username, user.id);
      return copy(user);
    },
    async findById(id) {
      const user = users.get(id);
      return user ? copy(user) : null;
    },
    async findByUsername(username) {
      const id = usernames.get(username);
      return id ? copy(users.get(id) as User) : null;
    },
    async listByIds(ids) {
      return ids
        .map((id) => users.get(id))
        .filter((user): user is User => Boolean(user))
        .map(copy);
    },
  };

  const sessionRepository: SessionRepository = {
    async upsert(session) {
      sessions.set(session.id, copy(session));
    },
    async findById(id) {
      const session = sessions.get(id);
      return session ? copy(session) : null;
    },
    async touch(id, expiresAt) {
      const session = sessions.get(id);
      if (session) {
        session.expiresAt = expiresAt;
      }
    },
    async delete(id) {
      sessions.delete(id);
    },
    async deleteExpired(nowIso) {
      for (const [id, session] of sessions) {
        if (session.expiresAt <= nowIso) {
          sessions.delete(id);
        }
      }
    },
  };

  const groupRepository: GroupRepository = {
    async create(group) {
      if (joinCodes.has(group.joinCode)) {
        throw new DuplicateKeyError("joinCode");
      }
      groups.set(group.id, copy(group));
      joinCodes.set(group.joinCode, group.id);
      return copy(group);
    },
    async findById(id) {
      const group = groups.get(id);
      return group ? copy(group) : null;
    },
    async findByJoinCode(joinCode) {
      const id = joinCodes.get(joinCode);
      return id ? copy(groups.get(id) as Group) : null;
    },
    async listByIds(ids) {
      return ids
        .map((id) => groups.get(id))
        .filter((group): group is Group => Boolean(group))
        .map(copy);
    },
  };

  const membershipRepository: MembershipRepository = {
    async create(membership) {
      const key = `${membership.userId}:${membership.groupId}`;
      if (memberships.has(key)) {
        throw new DuplicateKeyError("membership");
      }
      memberships.set(key, copy(membership));
      return copy(membership);
    },
    async findByUserAndGroup(userId, groupId) {
      const membership = memberships.get(`${userId}:${groupId}`);
      return membership ? copy(membership) : null;
    },
    async listByUser(userId) {
      return [...memberships.values()]
        .filter((membership) => membership.userId === userId)
        .map(copy);
    },
    async listByGroup(groupId) {
      return [...memberships.values()]
        .filter((membership) => membership.groupId === groupId)
        .map(copy);
    },
  };

  const completionRepository: CompletionRepository = {
    async create(completion) {
      const key = `${completion.userId}:${completion.groupId}:${completion.day}`;
      if (completions.has(key)) {
        throw new DuplicateKeyError("completion");
      }
      completions.set(key, copy(completion));
      return copy(completion);
    },
    async listByUserAndGroup(userId, groupId) {
      return [...completions.values()]
        .filter(
          (completion) =>
            completion.userId === userId && completion.groupId === groupId,
        )
        .sort((left, right) => left.day - right.day)
        .map(copy);
    },
    async listByGroup(groupId) {
      return [...completions.values()]
        .filter((completion) => completion.groupId === groupId)
        .sort((left, right) => left.day - right.day)
        .map(copy);
    },
  };

  const repositories: Repositories = {
    users: userRepository,
    sessions: sessionRepository,
    groups: groupRepository,
    memberships: membershipRepository,
    completions: completionRepository,
  };

  return {
    repositories,
    close: async () => undefined,
  };
}
