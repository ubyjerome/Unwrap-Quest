import type { Request } from "express";
import { SESSION_COOKIE_NAME } from "../middleware/index.js";
import { destroySession, regenerateSession, saveSession } from "../lib/session.js";
import { asyncHandler } from "../middleware/index.js";
import type { ApiContext } from "../context.js";

function bodyOf(request: Request): Record<string, unknown> {
  return request.body && typeof request.body === "object"
    ? (request.body as Record<string, unknown>)
    : {};
}

export function createAuthController(context: ApiContext) {
  return {
    signup: asyncHandler(async (request, response) => {
      const user = await context.auth.signup({
        username: bodyOf(request).username,
        password: bodyOf(request).password,
        confirmPassword: bodyOf(request).confirmPassword,
      });

      await regenerateSession(request);
      request.session.userId = user.id;
      await saveSession(request);

      response.status(201).json({ user });
    }),

    login: asyncHandler(async (request, response) => {
      const user = await context.auth.login({
        username: bodyOf(request).username,
        password: bodyOf(request).password,
      });

      await regenerateSession(request);
      request.session.userId = user.id;
      await saveSession(request);

      response.json({ user });
    }),

    logout: asyncHandler(async (request, response) => {
      await destroySession(request);
      response.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
      response.json({ ok: true });
    }),

    me: asyncHandler(async (request, response) => {
      if (!request.session?.userId) {
        response.json({ user: null });
        return;
      }

      const user = await context.auth.getPublicUser(request.session.userId);
      response.json({ user });
    }),
  };
}
