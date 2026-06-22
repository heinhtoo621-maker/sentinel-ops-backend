import { Router, type IRouter } from "express";
import { validate } from "../middlewares/validate";
import {
  CreateInspectionSchema,
  UpdateInspectionStatusSchema,
  ListInspectionsQuerySchema,
} from "../types/inspection";
import {
  handleCreateInspection,
  handleGetInspection,
  handleListInspections,
  handleUpdateInspectionStatus,
  handleGetInspectionStats,
} from "../controllers/inspection.controller";

const router: IRouter = Router();

router.get(
  "/inspections",
  validate(ListInspectionsQuerySchema, "query"),
  handleListInspections,
);

router.post(
  "/inspections",
  validate(CreateInspectionSchema, "body"),
  handleCreateInspection,
);

router.get("/inspections/stats", handleGetInspectionStats);

router.get("/inspections/:id", handleGetInspection);

router.patch(
  "/inspections/:id/status",
  validate(UpdateInspectionStatusSchema, "body"),
  handleUpdateInspectionStatus,
);

export default router;
