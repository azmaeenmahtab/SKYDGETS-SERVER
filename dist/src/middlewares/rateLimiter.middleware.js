import { rateLimit } from "express-rate-limit";
/**
 * Strict limiter for AI routes only (chat + ai-listing).
 * Gemini calls cost quota — 15 req/min per IP prevents runaway loops.
 */
export const aiLimiter = rateLimit({
    windowMs: 60_000, // 1 minute
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please slow down." },
});
/**
 * General API limiter — applies globally as a basic abuse guard.
 */
export const generalLimiter = rateLimit({
    windowMs: 60_000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests, please slow down." },
});
//# sourceMappingURL=rateLimiter.middleware.js.map