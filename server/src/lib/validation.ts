import { AppError } from "./errors.js";

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

export function validateUsername(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError(
      400,
      "INVALID_USERNAME",
      "Username must be 3 to 20 characters using letters, numbers, or underscores.",
    );
  }

  const username = value.trim();

  if (!USERNAME_PATTERN.test(username)) {
    throw new AppError(
      400,
      "INVALID_USERNAME",
      "Username must be 3 to 20 characters using letters, numbers, or underscores.",
    );
  }

  return username;
}

export function validateNewPassword(value: unknown, confirmValue: unknown): string {
  if (typeof value !== "string" || value.length < 8) {
    throw new AppError(400, "INVALID_PASSWORD", "Password must be at least 8 characters.");
  }

  if (value.length > 72) {
    throw new AppError(400, "INVALID_PASSWORD", "Password must be 72 characters or fewer.");
  }

  if (value !== confirmValue) {
    throw new AppError(400, "PASSWORD_MISMATCH", "Passwords do not match.");
  }

  return value;
}

export function validateLoginPassword(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Username or password is incorrect.");
  }
  return value;
}

export function validateGroupName(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError(400, "INVALID_GROUP_NAME", "Group name must be 2 to 40 characters.");
  }

  const name = value.trim();
  if (name.length < 2 || name.length > 40) {
    throw new AppError(400, "INVALID_GROUP_NAME", "Group name must be 2 to 40 characters.");
  }

  return name;
}

export function validateJoinCode(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError(400, "INVALID_JOIN_CODE", "Enter a 6 character join code.");
  }

  const code = value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) {
    throw new AppError(400, "INVALID_JOIN_CODE", "Enter a 6 character join code.");
  }

  return code;
}

export function validateNote(value: unknown): string {
  if (value === undefined || value === null || value === "") {
    return "";
  }

  if (typeof value !== "string") {
    throw new AppError(400, "INVALID_NOTE", "Note must be a single line of text.");
  }

  const note = value.trim();
  if (note.length > 280) {
    throw new AppError(400, "INVALID_NOTE", "Note must be 280 characters or fewer.");
  }

  return note;
}
