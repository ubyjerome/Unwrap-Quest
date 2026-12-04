import type { AppConfig } from "./config.js";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { createMemoryRepositories } from "./repositories/memory/index.js";
import { createMongoRepositories } from "./repositories/mongo/index.js";
import { RepositorySessionStore } from "./repositories/mongo/sessionStore.js";
import type { RepositoryBundle } from "./repositories/types.js";

async function connectRepositories(config: AppConfig): Promise<RepositoryBundle> {
  if (config.useMemoryStore) {
    console.warn("USE_MEMORY_STORE is enabled. Data will be lost when the server stops.");
    return createMemoryRepositories();
  }

  if (!config.mongoUri) {
    throw new Error(
      "No MongoDB connection details found. Set MONGODB_URI or MONGODB_URL, or set USE_MEMORY_STORE=true.",
    );
  }

  return createMongoRepositories(config.mongoUri);
}

async function main(): Promise<void> {
  const config = loadConfig();
  const bundle = await connectRepositories(config);
  const store = new RepositorySessionStore(bundle.repositories.sessions);
  const app = createApp({
    repositories: bundle.repositories,
    config,
    sessionStore: store,
  });

  await bundle.repositories.sessions
    .deleteExpired(new Date().toISOString())
    .catch(() => undefined);

  const server = app.listen(config.port, () => {
    const source = config.useMemoryStore ? "in-memory store" : "MongoDB";
    const unlock = config.devUnlockAll ? "all days unlocked" : "calendar unlocks";
    console.log(
      `Christmas Countdown API listening on http://localhost:${config.port} (${source}, ${unlock})`,
    );
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}. Shutting down.`);
    server.close(() => {
      bundle.close().finally(() => process.exit(0));
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("Failed to start the server.");
  console.error(error);
  process.exit(1);
});
