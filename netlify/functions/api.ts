import type { Express } from "express";
import serverless from "serverless-http";
import { createApp } from "../../server/src/app.js";
import { loadConfig } from "../../server/src/config.js";
import { connectRepositories } from "../../server/src/repositories/connect.js";
import { RepositorySessionStore } from "../../server/src/repositories/mongo/sessionStore.js";

const FUNCTION_PREFIX = "/.netlify/functions/api";

function rewriteToApiUrl(url: string): string {
  const queryIndex = url.indexOf("?");
  const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
  const search = queryIndex === -1 ? "" : url.slice(queryIndex);

  let rest = pathname;
  if (rest === FUNCTION_PREFIX) {
    rest = "";
  } else if (rest.startsWith(`${FUNCTION_PREFIX}/`)) {
    rest = rest.slice(FUNCTION_PREFIX.length);
  } else if (rest === "/api" || rest.startsWith("/api/")) {
    return `${rest}${search}`;
  }

  const suffix = rest.startsWith("/") ? rest : `/${rest}`;
  return `/api${suffix}${search}`;
}

let appPromise: Promise<Express> | null = null;

function getApp(): Promise<Express> {
  if (!appPromise) {
    appPromise = (async () => {
      const config = loadConfig();
      const bundle = await connectRepositories(config);
      const sessionStore = new RepositorySessionStore(bundle.repositories.sessions);

      await bundle.repositories.sessions
        .deleteExpired(new Date().toISOString())
        .catch(() => undefined);

      return createApp({
        repositories: bundle.repositories,
        config,
        sessionStore,
      });
    })().catch((error) => {
      appPromise = null;
      throw error;
    });
  }

  return appPromise;
}

type NetlifyHandler = ReturnType<typeof serverless>;

let handlerPromise: Promise<NetlifyHandler> | null = null;

function getHandler(): Promise<NetlifyHandler> {
  if (!handlerPromise) {
    handlerPromise = getApp()
      .then((app) =>
        serverless(app, {
          request: (request: { url: string }) => {
            request.url = rewriteToApiUrl(request.url);
          },
        }),
      )
      .catch((error) => {
        handlerPromise = null;
        throw error;
      });
  }

  return handlerPromise;
}

export const handler = async (
  event: Parameters<NetlifyHandler>[0],
  context: Parameters<NetlifyHandler>[1],
) => {
  const netlifyHandler = await getHandler();
  return netlifyHandler(event, context);
};
