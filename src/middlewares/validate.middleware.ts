import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
import { ApiError } from "../utils/ApiError.js";

/**
 * Factory middleware: validates req.body against a Zod schema.
 * Usage: router.post("/", validate(createProductSchema), controller.create)
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const messages = result.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join(", ");
      next(new ApiError(422, `Validation failed: ${messages}`));
      return;
    }
    req.body = result.data;
    next();
  };
}
