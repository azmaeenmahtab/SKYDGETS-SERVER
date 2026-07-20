/**
 * Strict limiter for AI routes only (chat + ai-listing).
 * Gemini calls cost quota — 15 req/min per IP prevents runaway loops.
 */
export declare const aiLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * General API limiter — applies globally as a basic abuse guard.
 */
export declare const generalLimiter: import("express-rate-limit").RateLimitRequestHandler;
//# sourceMappingURL=rateLimiter.middleware.d.ts.map