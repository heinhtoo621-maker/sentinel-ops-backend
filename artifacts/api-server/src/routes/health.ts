import { Router, type IRouter } from "express";
import {
  healthCheck,
  livenessProbe,
  readinessProbe,
} from "../controllers/health.controller";

const router: IRouter = Router();

router.get("/health", healthCheck);
router.get("/health/live", livenessProbe);
router.get("/health/ready", readinessProbe);

router.get("/healthz", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

export default router;
