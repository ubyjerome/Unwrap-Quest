import { asyncHandler } from "../middleware/index.js";
import type { ApiContext } from "../context.js";
import type { Request } from "express";

function bodyOf(request: Request): Record<string, unknown> {
  return request.body && typeof request.body === "object"
    ? (request.body as Record<string, unknown>)
    : {};
}

export function createGroupController(context: ApiContext) {
  return {
    create: asyncHandler(async (request, response) => {
      const group = await context.groups.createGroup(request.userId as string, {
        name: bodyOf(request).name,
      });

      response.status(201).json({ group });
    }),

    join: asyncHandler(async (request, response) => {
      const group = await context.groups.joinGroup(request.userId as string, {
        code: bodyOf(request).code,
      });

      response.json({ group });
    }),

    list: asyncHandler(async (request, response) => {
      const groups = await context.groups.listGroups(request.userId as string);
      response.json({ groups });
    }),

    detail: asyncHandler(async (request, response) => {
      const detail = await context.groups.getGroupDetails(
        request.userId as string,
        request.params.id,
      );
      response.json(detail);
    }),

    leaderboard: asyncHandler(async (request, response) => {
      const leaderboard = await context.groups.getLeaderboard(
        request.userId as string,
        request.params.id,
      );
      response.json({ leaderboard });
    }),

    complete: asyncHandler(async (request, response) => {
      const body = bodyOf(request);
      const result = await context.completions.complete({
        userId: request.userId as string,
        groupId: request.params.id,
        day: body.day,
        note: body.note,
      });

      response.status(201).json(result);
    }),
  };
}
