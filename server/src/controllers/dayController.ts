import { activities, getUnlockedThrough } from "@xmas/shared";
import { asyncHandler } from "../middleware/index.js";
import type { ApiContext } from "../context.js";

export function createDayController(context: ApiContext) {
  return {
    list: asyncHandler(async (_request, response) => {
      const now = context.now();
      const unlockedThrough = getUnlockedThrough(now, context.config.devUnlockAll);

      response.json({
        days: activities.map((activity) => ({
          ...activity,
          unlocked: activity.day <= unlockedThrough,
        })),
        unlockedThrough,
        serverTime: now.toISOString(),
        devUnlockAll: context.config.devUnlockAll,
      });
    }),
  };
}
