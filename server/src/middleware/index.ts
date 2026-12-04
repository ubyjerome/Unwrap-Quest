import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors.js";

export const SESSION_COOKIE_NAME = "xmas.sid";

export function asyncHandler(
  handler: (request: Request, response: Response, next: NextFunction) => Promise<unknown>,
) {
  return (request: Request, response: Response, next: NextFunction) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

export function requireAuth(request: Request, _response: Response, next: NextFunction) {
  if (!request.session?.userId) {
    next(new AppError(401, "UNAUTHENTICATED", "Please log in to continue."));
    return;
  }

  request.userId = request.session.userId;
  next();
}

export function optionalAuth(request: Request, _response: Response, next: NextFunction) {
  if (request.session?.userId) {
    request.userId = request.session.userId;
  }
  next();
}

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  next: NextFunction,
) {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    response.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: number }).status === 400
  ) {
    response.status(400).json({
      error: { code: "INVALID_JSON", message: "The request body must be valid JSON." },
    });
    return;
  }

  if (process.env.NODE_ENV !== "test") {
    console.error(error);
  }

  response.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." },
  });
}

export function notFoundHandler(_request: Request, response: Response) {
  response.status(404).json({
    error: { code: "NOT_FOUND", message: "That endpoint does not exist." },
  });
}
