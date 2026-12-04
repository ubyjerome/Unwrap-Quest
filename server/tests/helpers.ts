import type { AppConfig } from "../src/config.js";
import { createApp } from "../src/app.js";
import { createMemoryRepositories } from "../src/repositories/memory/index.js";
import type { Repositories } from "../src/repositories/types.js";

export const testConfig: AppConfig = {
  port: 0,
  nodeEnv: "test",
  isProduction: false,
  sessionSecret: "test-secret",
  mongoUri: null,
  useMemoryStore: true,
  devUnlockAll: true,
  clientOrigin: null,
};

export interface TestAppOptions {
  devUnlockAll?: boolean;
  now?: () => Date;
}

export interface TestApp {
  app: ReturnType<typeof createApp>;
  repositories: Repositories;
}

export function createTestApp(options: TestAppOptions = {}): TestApp {
  const bundle = createMemoryRepositories();
  const app = createApp({
    repositories: bundle.repositories,
    config: {
      ...testConfig,
      devUnlockAll: options.devUnlockAll ?? true,
    },
    now: options.now,
  });

  return { app, repositories: bundle.repositories };
}
