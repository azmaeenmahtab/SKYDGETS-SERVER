import { ApiError } from "../utils/ApiError.js";
/**
 * Centralized error handler — MUST be the last middleware registered in app.ts.
 * Catches anything passed to next(err) or thrown in asyncHandler-wrapped routes.
 */
export function errorMiddleware(err, req, res, 
// eslint-disable-next-line @typescript-eslint/no-unused-vars
next) {
    if (err instanceof ApiError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
    }
    // Unexpected errors — log and return a generic 500
    console.error("[Unhandled Error]", err);
    res.status(500).json({ error: "Internal server error" });
}
//# sourceMappingURL=error.middleware.js.map