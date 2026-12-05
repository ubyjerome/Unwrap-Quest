import type { AppConfig } from "../config.js";
import { createMemoryRepositories } from "./memory/index.js";
import { createMongoRepositories } from "./mongo/index.js";
import type { RepositoryBundle } from "./types.js";

export async function connectRepositories(config: AppConfig): Promise<RepositoryBundle> {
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
