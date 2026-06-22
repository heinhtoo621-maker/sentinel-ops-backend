import { type Request, type Response, type NextFunction } from "express";
import { NotFoundError } from "./errorHandler";

export function notFound(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new NotFoundError(`Route ${req.method} ${req.path}`));
}
