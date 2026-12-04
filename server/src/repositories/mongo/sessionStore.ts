import session from "express-session";
import type { SessionRepository } from "../types.js";

const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24 * 30;

export class RepositorySessionStore extends session.Store {
  constructor(private readonly repository: SessionRepository) {
    super();
  }

  get(
    sid: string,
    callback: (error: unknown, session?: session.SessionData | null) => void,
  ): void {
    this.repository
      .findById(sid)
      .then((stored) => {
        if (!stored) {
          callback(null, null);
          return;
        }

        const expires = new Date(stored.expiresAt);
        callback(null, {
          userId: stored.userId,
          cookie: {
            expires,
            originalMaxAge: Math.max(0, expires.getTime() - Date.now()),
          },
        });
      })
      .catch((error) => callback(error));
  }

  set(sid: string, data: session.SessionData, callback: (error?: unknown) => void): void {
    const cookieExpires = data.cookie?.expires;
    const expiresAt =
      cookieExpires instanceof Date
        ? cookieExpires.toISOString()
        : new Date(Date.now() + DEFAULT_TTL_MS).toISOString();

    if (!data.userId) {
      callback();
      return;
    }

    this.repository
      .upsert({ id: sid, userId: data.userId, expiresAt })
      .then(() => callback())
      .catch((error) => callback(error));
  }

  destroy(sid: string, callback: (error?: unknown) => void): void {
    this.repository
      .delete(sid)
      .then(() => callback())
      .catch((error) => callback(error));
  }

  touch(sid: string, data: session.SessionData, callback: (error?: unknown) => void): void {
    const cookieExpires = data.cookie?.expires;
    const expiresAt =
      cookieExpires instanceof Date
        ? cookieExpires.toISOString()
        : new Date(Date.now() + DEFAULT_TTL_MS).toISOString();

    this.repository
      .touch(sid, expiresAt)
      .then(() => callback())
      .catch((error) => callback(error));
  }
}
