import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(here, "../..");

dotenv.config({ path: path.join(rootDir, ".env") });
dotenv.config({ path: path.join(rootDir, "server", ".env") });

export interface AppConfig {
  port: number;
  nodeEnv: string;
  isProduction: boolean;
  sessionSecret: string;
  mongoUri: string | null;
  useMemoryStore: boolean;
  devUnlockAll: boolean;
  clientOrigin: string | null;
}

function buildMongoUri(): string | null {
  const direct = process.env.MONGODB_URI?.trim();
  if (direct) {
    return direct;
  }

  const hostAndDb = process.env.MONGODB_URL?.trim();
  if (!hostAndDb) {
    return null;
  }

  if (hostAndDb.startsWith("mongodb://") || hostAndDb.startsWith("mongodb+srv://")) {
    return hostAndDb;
  }

  const user = process.env.MONGODB_USER?.trim();
  const pass = process.env.MONGODB_PASS?.trim();
  const credentials = user && pass
    ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}@`
    : "";
  const suffix = hostAndDb.includes("?") ? "" : "?retryWrites=true&w=majority";

  return `mongodb+srv://${credentials}${hostAndDb}${suffix}`;
}

export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const isProduction = nodeEnv === "production";
  const sessionSecret = process.env.SESSION_SECRET ?? "dev-only-change-me";
  const useMemoryStore = process.env.USE_MEMORY_STORE === "true";

  if (isProduction && sessionSecret === "dev-only-change-me") {
    throw new Error("SESSION_SECRET must be set in production.");
  }

  return {
    port: Number(process.env.PORT ?? 3001),
    nodeEnv,
    isProduction,
    sessionSecret,
    mongoUri: buildMongoUri(),
    useMemoryStore,
    devUnlockAll: process.env.DEV_UNLOCK_ALL === "true",
    clientOrigin: process.env.CLIENT_ORIGIN?.trim() || null,
  };
}
