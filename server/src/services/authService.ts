import type { PublicUser, User } from "@xmas/shared";
import { DuplicateKeyError } from "../lib/errors.js";
import { AppError } from "../lib/errors.js";
import { createId } from "../lib/ids.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import {
  validateLoginPassword,
  validateNewPassword,
  validateUsername,
} from "../lib/validation.js";
import type { UserRepository } from "../repositories/types.js";

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
  };
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async signup(input: {
    username?: unknown;
    password?: unknown;
    confirmPassword?: unknown;
  }): Promise<PublicUser> {
    const username = validateUsername(input.username);
    const password = validateNewPassword(input.password, input.confirmPassword);

    const existing = await this.users.findByUsername(username);
    if (existing) {
      throw new AppError(409, "USERNAME_TAKEN", "That username is already taken.");
    }

    const passwordHash = await hashPassword(password);
    const user: User = {
      id: createId(),
      username,
      passwordHash,
      createdAt: this.now().toISOString(),
    };

    try {
      await this.users.create(user);
    } catch (error) {
      if (error instanceof DuplicateKeyError) {
        throw new AppError(409, "USERNAME_TAKEN", "That username is already taken.");
      }
      throw error;
    }

    return toPublicUser(user);
  }

  async login(input: { username?: unknown; password?: unknown }): Promise<PublicUser> {
    const username = typeof input.username === "string" ? input.username.trim() : "";
    const password = validateLoginPassword(input.password);

    const user = username ? await this.users.findByUsername(username) : null;
    const valid = user ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !valid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Username or password is incorrect.");
    }

    return toPublicUser(user);
  }

  async getPublicUser(userId: string): Promise<PublicUser | null> {
    const user = await this.users.findById(userId);
    return user ? toPublicUser(user) : null;
  }
}
