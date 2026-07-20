import type { Request, Response, NextFunction } from "express";
/**
 * Centralized error handler — MUST be the last middleware registered in app.ts.
 * Catches anything passed to next(err) or thrown in asyncHandler-wrapped routes.
 */
export declare function errorMiddleware(err: unknown, req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=error.middleware.d.ts.map