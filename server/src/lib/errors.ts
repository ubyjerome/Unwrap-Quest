export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export class DuplicateKeyError extends Error {
  readonly context: string;

  constructor(context: string) {
    super(`Duplicate key for ${context}`);
    this.name = "DuplicateKeyError";
    this.context = context;
  }
}
