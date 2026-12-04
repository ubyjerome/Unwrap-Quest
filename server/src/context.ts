import type { AppConfig } from "./config.js";
import type { AuthService } from "./services/authService.js";
import type { CompletionService } from "./services/completionService.js";
import type { GroupService } from "./services/groupService.js";

export interface ApiContext {
  config: AppConfig;
  auth: AuthService;
  groups: GroupService;
  completions: CompletionService;
  now: () => Date;
}
