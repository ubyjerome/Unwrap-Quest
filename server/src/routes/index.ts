import { Router } from "express";
import type { ApiContext } from "../context.js";
import { createAuthController } from "../controllers/authController.js";
import { createDayController } from "../controllers/dayController.js";
import { requireAuth } from "../middleware/index.js";
import { createAuthRouter } from "./authRoutes.js";
import { createGroupRouter } from "./groupRoutes.js";

export function createApiRouter(context: ApiContext): Router {
  const router = Router();
  const authController = createAuthController(context);
  const dayController = createDayController(context);

  router.use("/auth", createAuthRouter(context));
  router.get("/me", authController.me);
  router.get("/days", requireAuth, dayController.list);
  router.use("/groups", createGroupRouter(context));

  return router;
}
