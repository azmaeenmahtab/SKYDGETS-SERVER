import type { RequestHandler } from "express";
/**
 * Wraps async route handlers so they forward thrown errors to error.middleware.
 * No route handler needs its own try/catch — just wrap with asyncHandler().
 */
export declare const asyncHandler: (fn: RequestHandler) => RequestHandler;
//# sourceMappingURL=asyncHandler.d.ts.map