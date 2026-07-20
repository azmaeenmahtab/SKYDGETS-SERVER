/**
 * Wraps async route handlers so they forward thrown errors to error.middleware.
 * No route handler needs its own try/catch — just wrap with asyncHandler().
 */
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
//# sourceMappingURL=asyncHandler.js.map