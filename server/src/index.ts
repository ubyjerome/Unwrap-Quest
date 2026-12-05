import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { connectRepositories } from "./repositories/connect.js";
import { RepositorySessionStore } from "./repositories/mongo/sessionStore.js";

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
