import { jwtVerify, createRemoteJWKSet } from "jose";
import type { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

const JWKS = createRemoteJWKSet(
  new URL(`${env.AUTH_SERVER_URL}/api/auth/jwks`)
);

/**
 * Verifies the Bearer JWT issued by the Better Auth server (Next.js app).
 * Express only verifies, never issues.
 */
export async function verifyJWT(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) throw new ApiError(401, "Not authenticated");

    const { payload } = await jwtVerify(token, JWKS);
    req.user = {
      id: payload.sub as string,
      role: payload.role as "customer" | "admin",
    };
    next();
  } catch (err) {
    if (err instanceof ApiError) {
      next(err);
    } else {
      next(new ApiError(401, "Invalid or expired token"));
    }
  }
}

/**
 * Must be used after verifyJWT. Rejects non-admin users.
 */
export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.user?.role !== "admin") {
    next(new ApiError(403, "Admin access required"));
    return;
  }
  next();
}
