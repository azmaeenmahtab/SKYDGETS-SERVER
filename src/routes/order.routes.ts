import { Router } from "express";
import { orderController } from "../controllers/order.controller.js";
import { verifyJWT, requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  checkoutSchema,
  updateOrderStatusSchema,
} from "../validators/order.validator.js";
import type { Request, Response, NextFunction } from "express";
import { jwtVerify, createRemoteJWKSet } from "jose";
import { env } from "../config/env.js";

const router = Router();

const JWKS = createRemoteJWKSet(
  new URL(`${env.AUTH_SERVER_URL}/api/auth/jwks`)
);

/**
 * optionalJWT: attaches req.user if a valid token is present, otherwise continues.
 * Used on routes that support both authenticated and guest access.
 */
async function optionalJWT(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token) {
      const { payload } = await jwtVerify(token, JWKS);
      req.user = {
        id: payload.sub as string,
        role: payload.role as "customer" | "admin",
      };
    }
  } catch {
    // Token absent or invalid — continue as guest
  }
  next();
}

// POST /orders — checkout (guest + authenticated supported)
router.post(
  "/",
  optionalJWT,
  validate(checkoutSchema),
  orderController.checkout
);

// GET /orders — logged-in user's order history (admin gets all)
router.get("/", verifyJWT, orderController.list);

// GET /orders/:orderNumber — single order detail
// Optional auth: guests can access by orderNumber, authenticated users get ownership check
router.get("/:orderNumber", optionalJWT, orderController.getByOrderNumber);

// PATCH /orders/:id/status — admin only
router.patch(
  "/:id/status",
  verifyJWT,
  requireAdmin,
  validate(updateOrderStatusSchema),
  orderController.updateStatus
);

export default router;
