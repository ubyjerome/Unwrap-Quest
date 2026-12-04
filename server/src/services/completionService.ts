import {
  POINTS_PER_COMPLETION,
  TOTAL_DAYS,
  getUnlockedThrough,
  type Completion,
  type CompletionResult,
} from "@xmas/shared";
import { AppError, DuplicateKeyError } from "../lib/errors.js";
import { createId } from "../lib/ids.js";
import { validateNote } from "../lib/validation.js";
import type { CompletionRepository } from "../repositories/types.js";
import type { GroupService } from "./groupService.js";

export interface CompletionServiceOptions {
  devUnlockAll: boolean;
  now: () => Date;
}

export function parseDay(value: unknown): number {
  const day =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN;

  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) {
    throw new AppError(400, "INVALID_DAY", "Day must be a number from 1 to 25.");
  }

  return day;
}

export class CompletionService {
  constructor(
    private readonly groups: GroupService,
    private readonly completions: CompletionRepository,
    private readonly options: CompletionServiceOptions,
  ) {}

  async complete(input: {
    userId: string;
    groupId: string;
    day: unknown;
    note?: unknown;
  }): Promise<CompletionResult> {
    const day = parseDay(input.day);
    const note = validateNote(input.note);

    await this.groups.requireGroup(input.groupId);
    await this.groups.requireMembership(input.userId, input.groupId);

    const now = this.options.now();
    const unlockedThrough = getUnlockedThrough(now, this.options.devUnlockAll);

    if (day > unlockedThrough) {
      throw new AppError(403, "DAY_LOCKED", "That day is still locked.");
    }

    const completion: Completion = {
      id: createId(),
      userId: input.userId,
      groupId: input.groupId,
      day,
      note,
      points: POINTS_PER_COMPLETION,
      completedAt: now.toISOString(),
    };

    try {
      await this.completions.create(completion);
    } catch (error) {
      if (error instanceof DuplicateKeyError) {
        throw new AppError(
          409,
          "ALREADY_COMPLETED",
          "You already completed this day in this group.",
        );
      }
      throw error;
    }

    const all = await this.completions.listByUserAndGroup(input.userId, input.groupId);

    return {
      completion,
      totalPoints: all.reduce((total, item) => total + item.points, 0),
      unlockedThrough,
    };
  }
}
