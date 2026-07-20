import type { Request, Response, NextFunction, RequestHandler } from "express";

/**
 * Wraps async route handlers so they forward thrown errors to error.middleware.
 * No route handler needs its own try/catch — just wrap with asyncHandler().
 */
export const asyncHandler =
  (fn: RequestHandler): RequestHandler =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
