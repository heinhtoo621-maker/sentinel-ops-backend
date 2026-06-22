import { type Request, type Response, type NextFunction } from "express";
import { type ZodTypeAny, ZodError } from "zod";
import { ValidationError } from "./errorHandler";

type RequestTarget = "body" | "query" | "params";

function formatZodError(err: ZodError): string {
  return err.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message}`;
    })
    .join("; ");
}

export function validate<T extends ZodTypeAny>(
  schema: T,
  target: RequestTarget = "body",
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return next(new ValidationError(formatZodError(result.error)));
    }

    if (target === "query") {
      Object.assign(req.query, result.data);
    } else {
      req[target] = result.data as Request[typeof target];
    }
    next();
  };
}
