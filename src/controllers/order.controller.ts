import type { Request, Response } from "express";
import { orderService } from "../services/order.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

const GUEST_TOKEN_COOKIE = "guestToken";

export const orderController = {
  /**
   * POST /orders — checkout
   * verifyJWT is optional (supports guest checkout)
   */
  checkout: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    const guestToken = req.cookies?.[GUEST_TOKEN_COOKIE] as string | undefined;

    const { shippingAddress, paymentMethod, guestContact, notes } = req.body;

    if (!shippingAddress || !paymentMethod) {
      throw new ApiError(400, "shippingAddress and paymentMethod are required");
    }

    const order = await orderService.checkout({
      userId,
      guestToken,
      guestContact,
      shippingAddress,
      paymentMethod,
      notes,
    });

    res.status(201).json(order);
  }),

  /**
   * GET /orders — logged-in user's own order history
   */
  list: asyncHandler(async (req: Request, res: Response) => {
    const isAdmin = req.user?.role === "admin";

    if (isAdmin) {
      // Admin gets all orders
      const orders = await orderService.getAllOrders();
      return res.json(orders);
    }

    const userId = req.user!.id;
    const orders = await orderService.getOrderHistory(userId);
    res.json(orders);
  }),

  /**
   * GET /orders/:orderNumber — single order detail
   * Accessible by owner, admin, or if it's a guest order (identified by orderNumber)
   */
  getByOrderNumber: asyncHandler(async (req: Request, res: Response) => {
    const orderNumber = req.params.orderNumber as string;
    const order = await orderService.getOrderByNumber(
      orderNumber,
      req.user?.id,
      req.user?.role
    );
    res.json(order);
  }),

  /**
   * PATCH /orders/:id/status — admin only, updates orderStatus + pushes to statusHistory
   */
  updateStatus: asyncHandler(async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const { status, note } = req.body as {
      status: string;
      note?: string;
    };

    const validStatuses = [
      "placed",
      "confirmed",
      "shipped",
      "delivered",
      "cancelled",
      "return_requested",
      "returned",
    ];

    if (!status || !validStatuses.includes(status)) {
      throw new ApiError(
        400,
        `status must be one of: ${validStatuses.join(", ")}`
      );
    }

    const order = await orderService.updateOrderStatus(
      id,
      status as any,
      note,
      req.user!.id
    );

    res.json(order);
  }),
};
