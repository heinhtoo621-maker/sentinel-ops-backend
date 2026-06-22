import { type Request, type Response, type NextFunction } from "express";
import {
  type CreateInspectionInput,
  type UpdateInspectionStatusInput,
  type ListInspectionsQuery,
} from "../types/inspection";
import {
  createInspection,
  getInspection,
  listInspections,
  updateInspectionStatus,
  getInspectionStats,
} from "../services/inspection.service";

export function handleCreateInspection(
  req: Request<object, object, CreateInspectionInput>,
  res: Response,
  next: NextFunction,
): void {
  try {
    const inspection = createInspection(req.body);
    res.status(201).json({ success: true, data: inspection });
  } catch (err) {
    next(err);
  }
}

export function handleGetInspection(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): void {
  try {
    const inspection = getInspection(req.params.id);
    res.status(200).json({ success: true, data: inspection });
  } catch (err) {
    next(err);
  }
}

export function handleListInspections(
  req: Request<object, object, object, ListInspectionsQuery>,
  res: Response,
  next: NextFunction,
): void {
  try {
    const inspections = listInspections(req.query);
    res.status(200).json({
      success: true,
      data: inspections,
      meta: { count: inspections.length },
    });
  } catch (err) {
    next(err);
  }
}

export function handleUpdateInspectionStatus(
  req: Request<{ id: string }, object, UpdateInspectionStatusInput>,
  res: Response,
  next: NextFunction,
): void {
  try {
    const updated = updateInspectionStatus(req.params.id, req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export function handleGetInspectionStats(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const stats = getInspectionStats();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}
