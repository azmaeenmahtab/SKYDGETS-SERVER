import type { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { cartService } from "../services/cart.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

const GUEST_TOKEN_COOKIE = "guestToken";
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  // In production, set secure: true — we skip it here since the backend may not be on HTTPS locally
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

/**
 * Reads userId from req.user (if authenticated) and guestToken from the cookie.
 * Also ensures a guestToken cookie is set on the response if the user is a guest.
 * Returns { userId, guestToken } — exactly one will be defined per request
 * (or both if the user just logged in but hasn't merged yet).
 */
function resolveIdentity(req: Request, res: Response): {
  userId?: string;
  guestToken?: string;
} {
  const userId = req.user?.id;
  let guestToken = req.cookies?.[GUEST_TOKEN_COOKIE] as string | undefined;

  if (!userId && !guestToken) {
    // First-time guest interaction — mint a new guestToken
    guestToken = uuidv4();
    res.cookie(GUEST_TOKEN_COOKIE, guestToken, COOKIE_OPTIONS);
  }

  return { userId, guestToken };
}

export const cartController = {
  getCart: asyncHandler(async (req: Request, res: Response) => {
    const { userId, guestToken } = resolveIdentity(req, res);
    const cart = await cartService.getCart(userId, guestToken);
    res.json(cart);
  }),

  addItem: asyncHandler(async (req: Request, res: Response) => {
    const { userId, guestToken } = resolveIdentity(req, res);
    const { productId, quantity } = req.body as {
      productId: string;
      quantity: number;
    };
    if (!productId || typeof quantity !== "number" || quantity < 1) {
      throw new ApiError(400, "productId and a positive quantity are required");
    }
    const cart = await cartService.addItem(
      userId,
      guestToken,
      productId,
      quantity
    );
    res.json(cart);
  }),

  updateItem: asyncHandler(async (req: Request, res: Response) => {
    const { userId, guestToken } = resolveIdentity(req, res);
    const productId = req.params.productId as string;
    const { quantity } = req.body as { quantity: number };
    if (typeof quantity !== "number" || quantity < 0) {
      throw new ApiError(400, "quantity must be a non-negative number");
    }
    const cart = await cartService.updateItem(
      userId,
      guestToken,
      productId,
      quantity
    );
    res.json(cart);
  }),

  removeItem: asyncHandler(async (req: Request, res: Response) => {
    const { userId, guestToken } = resolveIdentity(req, res);
    const productId = req.params.productId as string;
    const cart = await cartService.removeItem(userId, guestToken, productId);
    res.json(cart);
  }),

  clearCart: asyncHandler(async (req: Request, res: Response) => {
    const { userId, guestToken } = resolveIdentity(req, res);
    await cartService.clearCart(userId, guestToken);
    res.json({ message: "Cart cleared" });
  }),

  mergeCart: asyncHandler(async (req: Request, res: Response) => {
    // verifyJWT is required on this route — userId is guaranteed
    const userId = req.user!.id;
    const guestToken = req.cookies?.[GUEST_TOKEN_COOKIE] as string | undefined;

    if (!guestToken) {
      // No guest cart to merge — just return current user cart
      const cart = await cartService.getCart(userId, undefined);
      return res.json(cart);
    }

    await cartService.mergeGuestCart(userId, guestToken);

    // Clear the guestToken cookie now that it's merged
    res.clearCookie(GUEST_TOKEN_COOKIE);

    const cart = await cartService.getCart(userId, undefined);
    res.json(cart);
  }),
};
