/**
 * Chat Routes
 *
 * POST /chat/sessions                   — create a new session
 * GET  /chat/sessions/:id/messages      — fetch session message history
 * POST /chat/sessions/:id/messages      — send a message (SSE streaming response)
 *
 * The message-send route has:
 *   - aiLimiter (15 req/min) to protect Gemini quota
 *   - optional verifyJWT (soft — not required, just enriches req.user if token present)
 */
import { Router } from "express";
import { chatController } from "../controllers/chat.controller.js";
import { aiLimiter } from "../middlewares/rateLimiter.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * Soft JWT middleware — tries to verify a Bearer token if one is present,
 * populates req.user, but does NOT throw if absent.
 * This lets unauthenticated users use the chat widget while still giving
 * authenticated users their session identity for order lookups.
 */
import { jwtVerify, createRemoteJWKSet } from "jose";
import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

const JWKS = createRemoteJWKSet(
  new URL(`${env.AUTH_SERVER_URL}/api/auth/jwks`)
);

async function softVerifyJWT(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) {
    return next(); // guest — proceed without user
  }
  try {
    const { payload } = await jwtVerify(token, JWKS);
    req.user = {
      id: payload.sub as string,
      role: payload.role as "customer" | "admin",
    };
  } catch {
    // Invalid/expired token — treat as guest rather than blocking
  }
  next();
}

const router = Router();

// POST /chat/sessions — create session (soft auth — works for guests too)
router.post(
  "/sessions",
  asyncHandler(softVerifyJWT),
  chatController.createSession
);

// GET /chat/sessions/:id/messages — fetch history
router.get(
  "/sessions/:id/messages",
  asyncHandler(softVerifyJWT),
  chatController.getMessages
);

// POST /chat/sessions/:id/messages — send message, SSE stream back
// aiLimiter: 15 req/min per IP (protects Gemini quota)
router.post(
  "/sessions/:id/messages",
  aiLimiter,
  asyncHandler(softVerifyJWT),
  chatController.sendMessage
);

export default router;
