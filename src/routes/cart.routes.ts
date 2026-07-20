import { Router } from "express";
import { cartController } from "../controllers/cart.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// GET /cart — get current cart (userId if authenticated, else guestToken cookie)
// verifyJWT is optional here: we call it only to extract req.user if the token exists
router.get("/", optionalJWT, cartController.getCart);

// POST /cart/items — add item
router.post("/items", optionalJWT, cartController.addItem);

// PATCH /cart/items/:productId — update quantity (0 = remove)
router.patch("/items/:productId", optionalJWT, cartController.updateItem);

// DELETE /cart/items/:productId — remove item
router.delete("/items/:productId", optionalJWT, cartController.removeItem);

// DELETE /cart — clear entire cart
router.delete("/", optionalJWT, cartController.clearCart);

// POST /cart/merge — merge guest cart into user cart after login (requires auth)
router.post("/merge", verifyJWT, cartController.mergeCart);

export default router;

/**
 * optionalJWT: like verifyJWT but doesn't throw if no token is present.
 * Sets req.user if a valid token exists, otherwise continues without it.
 */
import type { Request, Response, NextFunction } from "express";
import { jwtVerify, createRemoteJWKSet } from "jose";
import { env } from "../config/env.js";

const JWKS = createRemoteJWKSet(
  new URL(`${env.AUTH_SERVER_URL}/api/auth/jwks`)
);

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
    // Token invalid or absent — continue as guest
  }
  next();
}
