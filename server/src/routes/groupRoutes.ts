import { Router } from "express";
import type { ApiContext } from "../context.js";
import { createGroupController } from "../controllers/groupController.js";
import { requireAuth } from "../middleware/index.js";

export function createGroupRouter(context: ApiContext): Router {
  const controller = createGroupController(context);
  const router = Router();

  router.use(requireAuth);

  router.post("/", controller.create);
  router.post("/join", controller.join);
  router.get("/", controller.list);
  router.get("/:id/leaderboard", controller.leaderboard);
  router.get("/:id", controller.detail);
  router.post("/:id/completions", controller.complete);

  return router;
}
