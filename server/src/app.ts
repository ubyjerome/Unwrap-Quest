import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import session from "express-session";
import type { AppConfig } from "./config.js";
import type { ApiContext } from "./context.js";
import { AuthService } from "./services/authService.js";
import { CompletionService } from "./services/completionService.js";
import { GroupService } from "./services/groupService.js";
import type { Repositories } from "./repositories/types.js";
import { createApiRouter } from "./routes/index.js";
import {
  SESSION_COOKIE_NAME,
  errorHandler,
  notFoundHandler,
} from "./middleware/index.js";

export interface CreateAppOptions {
  repositories: Repositories;
  config: AppConfig;
  sessionStore?: session.Store;
  now?: () => Date;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, "../../client/dist");

function createCorsMiddleware(config: AppConfig) {
  return (request: Request, response: Response, next: NextFunction) => {
    const origin = request.headers.origin;

    if (config.clientOrigin && origin === config.clientOrigin) {
      response.setHeader("Access-Control-Allow-Origin", origin);
      response.setHeader("Access-Control-Allow-Credentials", "true");
      response.setHeader("Access-Control-Allow-Headers", "Content-Type");
      response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
      response.setHeader("Vary", "Origin");
    }

    if (request.method === "OPTIONS") {
      response.sendStatus(204);
      return;
    }

    next();
  };
}

export function createApp(options: CreateAppOptions): Express {
  const { repositories, config } = options;
  const now = options.now ?? (() => new Date());
  const app = express();

  const groups = new GroupService(repositories, {
    devUnlockAll: config.devUnlockAll,
    now,
  });
  const completions = new CompletionService(groups, repositories.completions, {
    devUnlockAll: config.devUnlockAll,
    now,
  });
  const context: ApiContext = {
    config,
    auth: new AuthService(repositories.users, now),
    groups,
    completions,
    now,
  };

  app.disable("x-powered-by");
  if (config.isProduction) {
    app.set("trust proxy", 1);
  }

  app.use(createCorsMiddleware(config));
  app.use(express.json({ limit: "100kb" }));

  app.use((request, response, next) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Referrer-Policy", "no-referrer");
    if (request.path.startsWith("/api")) {
      response.setHeader("Cache-Control", "no-store");
    }
    next();
  });

  app.use(
    session({
      name: SESSION_COOKIE_NAME,
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: options.sessionStore,
      cookie: {
        httpOnly: true,
        secure: config.isProduction,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 30,
        path: "/",
      },
    }),
  );

  app.use("/api", createApiRouter(context));
  app.use("/api", notFoundHandler);

  if (existsSync(path.join(clientDist, "index.html"))) {
    app.use(express.static(clientDist));
    app.get("*", (request, response, next) => {
      if (request.path.startsWith("/api")) {
        next();
        return;
      }
      response.sendFile(path.join(clientDist, "index.html"));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
