import { Router } from "express";
import type { ApiContext } from "../context.js";
import { createAuthController } from "../controllers/authController.js";
import { requireAuth } from "../middleware/index.js";

export function createAuthRouter(context: ApiContext): Router {
  const controller = createAuthController(context);
  const router = Router();

  router.post("/signup", controller.signup);
  router.post("/login", controller.login);
  router.post("/logout", requireAuth, controller.logout);

  return router;
}
