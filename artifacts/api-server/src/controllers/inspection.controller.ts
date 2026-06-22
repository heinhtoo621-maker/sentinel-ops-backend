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

export async function handleCreateInspection(
  req: Request<object, object, CreateInspectionInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const inspection = await createInspection(req.body);
    res.status(201).json({ success: true, data: inspection });
  } catch (err) {
    next(err);
  }
}

export async function handleGetInspection(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const inspection = await getInspection(req.params.id);
    res.status(200).json({ success: true, data: inspection });
  } catch (err) {
    next(err);
  }
}

export async function handleListInspections(
  req: Request<object, object, object, ListInspectionsQuery>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const inspections = await listInspections(req.query);
    res.status(200).json({
      success: true,
      data: inspections,
      meta: { count: inspections.length },
    });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateInspectionStatus(
  req: Request<{ id: string }, object, UpdateInspectionStatusInput>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const updated = await updateInspectionStatus(req.params.id, req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function handleGetInspectionStats(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const stats = await getInspectionStats();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}
