import { describe, expect, it } from "vitest";
import {
  getNextUnlockAt,
  getUnlockedThrough,
  isDayUnlocked,
  POINTS_PER_COMPLETION,
} from "@xmas/shared";
import { createMemoryRepositories } from "../../src/repositories/memory/index.js";
import { GroupService } from "../../src/services/groupService.js";
import { CompletionService } from "../../src/services/completionService.js";
import { AppError } from "../../src/lib/errors.js";

const decemberThird = new Date(2026, 11, 3, 12, 0, 0);
const novemberFifteenth = new Date(2026, 10, 15, 12, 0, 0);
const januaryTenth = new Date(2027, 0, 10, 12, 0, 0);

describe("unlock rule", () => {
  it("unlocks nothing before December", () => {
    expect(getUnlockedThrough(novemberFifteenth)).toBe(0);
    expect(isDayUnlocked(1, novemberFifteenth)).toBe(false);
  });

  it("unlocks days up to the current day in December", () => {
    expect(getUnlockedThrough(decemberThird)).toBe(3);
    expect(isDayUnlocked(3, decemberThird)).toBe(true);
    expect(isDayUnlocked(4, decemberThird)).toBe(false);
  });

  it("unlocks the entire map after Christmas", () => {
    expect(getUnlockedThrough(new Date(2026, 11, 25))).toBe(25);
    expect(getUnlockedThrough(new Date(2026, 11, 31))).toBe(25);
    expect(getUnlockedThrough(januaryTenth)).toBe(25);
  });

  it("unlocks every day when the override is enabled", () => {
    expect(getUnlockedThrough(novemberFifteenth, true)).toBe(25);
  });

  it("reports the next unlock time", () => {
    expect(getNextUnlockAt(decemberThird)).toBe(
      new Date(2026, 11, 4).toISOString(),
    );
    expect(getNextUnlockAt(new Date(2026, 11, 25))).toBeNull();
    expect(getNextUnlockAt(novemberFifteenth)).toBe(
      new Date(2026, 11, 1).toISOString(),
    );
  });
});

describe("points and one completion per day", () => {
  async function setup(options: { devUnlockAll: boolean; now: Date }) {
    const bundle = createMemoryRepositories();
    const now = () => options.now;
    const groups = new GroupService(bundle.repositories, {
      devUnlockAll: options.devUnlockAll,
      now,
    });
    const completions = new CompletionService(groups, bundle.repositories.completions, {
      devUnlockAll: options.devUnlockAll,
      now,
    });

    const user = {
      id: "user-1",
      username: "santa",
      passwordHash: "hash",
      createdAt: new Date().toISOString(),
    };
    await bundle.repositories.users.create(user);
    const group = await groups.createGroup(user.id, { name: "Sleigh Crew" });

    return { completions, group, userId: user.id };
  }

  it("awards ten points per day from the server", async () => {
    const { completions, group, userId } = await setup({
      devUnlockAll: true,
      now: decemberThird,
    });

    const first = await completions.complete({ userId, groupId: group.id, day: 1 });
    const second = await completions.complete({ userId, groupId: group.id, day: 2 });

    expect(first.completion.points).toBe(POINTS_PER_COMPLETION);
    expect(first.totalPoints).toBe(10);
    expect(second.totalPoints).toBe(20);
  });

  it("rejects a second completion for the same day", async () => {
    const { completions, group, userId } = await setup({
      devUnlockAll: true,
      now: decemberThird,
    });

    await completions.complete({ userId, groupId: group.id, day: 1 });

    await expect(
      completions.complete({ userId, groupId: group.id, day: 1 }),
    ).rejects.toMatchObject({ status: 409, code: "ALREADY_COMPLETED" });
  });

  it("rejects a locked day", async () => {
    const { completions, group, userId } = await setup({
      devUnlockAll: false,
      now: decemberThird,
    });

    await expect(
      completions.complete({ userId, groupId: group.id, day: 4 }),
    ).rejects.toBeInstanceOf(AppError);

    await expect(
      completions.complete({ userId, groupId: group.id, day: 4 }),
    ).rejects.toMatchObject({ status: 403, code: "DAY_LOCKED" });
  });
});
