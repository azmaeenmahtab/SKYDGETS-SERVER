import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
/**
 * Factory middleware: validates req.body against a Zod schema.
 * Usage: router.post("/", validate(createProductSchema), controller.create)
 */
export declare function validate(schema: ZodSchema): (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=validate.middleware.d.ts.map