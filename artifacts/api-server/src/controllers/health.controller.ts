import { type Request, type Response, type NextFunction } from "express";
import { getSystemHealth } from "../services/health.service";

export function healthCheck(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const health = getSystemHealth();
    res.status(200).json({ success: true, data: health });
  } catch (err) {
    next(err);
  }
}

export function livenessProbe(
  _req: Request,
  res: Response,
): void {
  res.status(200).json({ alive: true });
}

export function readinessProbe(
  _req: Request,
  res: Response,
): void {
  res.status(200).json({ ready: true });
}
