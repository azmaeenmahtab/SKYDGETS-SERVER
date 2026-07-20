import { ObjectId } from "mongodb";
import { cartService } from "./cart.service.js";
import { orderRepository } from "../repositories/order.repository.js";
import { productRepository } from "../repositories/product.repository.js";
import { ApiError } from "../utils/ApiError.js";
import type { Order, OrderItem, Address } from "../types/order.types.js";

/**
 * Generate a human-readable order number: ORD-YYYYMMDD-XXXX
 * The XXXX portion is a zero-padded random number.
 */
function generateOrderNumber(): string {
  const now = new Date();
  const date = now
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, ""); // e.g. "20260720"
  const suffix = String(Math.floor(1000 + Math.random() * 9000)); // 4-digit
  return `ORD-${date}-${suffix}`;
}

export const orderService = {
  /**
   * Checkout — creates an order from the current cart.
   * Supports guest checkout (userId is optional).
   * Uses atomic stock decrement to prevent overselling.
   */
  async checkout(params: {
    userId?: string;
    guestToken?: string;
    guestContact?: { name: string; phone: string; email?: string };
    shippingAddress: Address;
    paymentMethod: "cod" | "bkash" | "nagad" | "card";
    notes?: string;
  }): Promise<Order> {
    const { userId, guestToken, guestContact, shippingAddress, paymentMethod, notes } =
      params;

    // 1. Fetch cart
    const cart = await cartService.getCart(userId, guestToken);
    if (cart.items.length === 0) {
      throw new ApiError(400, "Your cart is empty");
    }

    // 2. Re-check stock for every item right now (stock could have changed since add)
    for (const item of cart.items) {
      const product = await productRepository.findById(item.productId);
      if (!product) {
        throw new ApiError(
          400,
          `Product "${item.title}" is no longer available`
        );
      }
      if (product.status !== "published") {
        throw new ApiError(
          400,
          `Product "${product.title}" is no longer available for purchase`
        );
      }
      if (product.stock < item.quantity) {
        throw new ApiError(
          400,
          `"${product.title}" only has ${product.stock} unit(s) left in stock — your cart has ${item.quantity}`
        );
      }
    }

    // 3. Atomically decrement stock for each item
    // If any decrement fails (another checkout beat us), roll back and reject
    const decremented: Array<{ productId: string; quantity: number }> = [];

    for (const item of cart.items) {
      const updated = await productRepository.atomicDecrementStock(
        item.productId,
        item.quantity
      );

      if (!updated) {
        // Atomic check failed — another checkout grabbed the stock
        // Roll back all successful decrements
        for (const d of decremented) {
          await productRepository.update(d.productId, {
            $inc: { stock: d.quantity },
          } as any);
        }
        throw new ApiError(
          400,
          `"${item.title}" just went out of stock — please update your cart`
        );
      }

      decremented.push({ productId: item.productId, quantity: item.quantity });
    }

    // 4. Snapshot each item
    const orderItems: OrderItem[] = await Promise.all(
      cart.items.map(async (item) => {
        const product = await productRepository.findById(item.productId);
        return {
          productId: new ObjectId(item.productId),
          titleSnapshot: item.title,
          imageSnapshot: item.image,
          priceSnapshot: item.priceAtAdd,
          condition: item.condition,
          quantity: item.quantity,
        };
      })
    );

    // 5. Calculate totals
    const subtotal = orderItems.reduce(
      (sum, i) => sum + i.priceSnapshot * i.quantity,
      0
    );
    const shippingFee = 0; // Free shipping for now
    const discount = 0;
    const total = subtotal + shippingFee - discount;

    // 6. Generate order number
    const orderNumber = generateOrderNumber();

    // 7. Create order document
    const now = new Date();
    const orderDoc: Omit<Order, "_id" | "createdAt" | "updatedAt"> = {
      orderNumber,
      userId: userId ? new ObjectId(userId) : undefined,
      guestContact,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      discount,
      total,
      paymentMethod,
      paymentStatus: "pending",
      orderStatus: "placed",
      statusHistory: [{ status: "placed", changedAt: now }],
      notes,
    };

    const order = await orderRepository.create(orderDoc);

    // 8. Clear cart
    await cartService.clearCart(userId, guestToken);

    return order;
  },

  async getOrderHistory(userId: string): Promise<Order[]> {
    return orderRepository.findByUserId(userId);
  },

  async getAllOrders(): Promise<Order[]> {
    return orderRepository.findAll();
  },

  async getOrderByNumber(
    orderNumber: string,
    requestingUserId?: string,
    requestingRole?: string
  ): Promise<Order> {
    const order = await orderRepository.findByOrderNumber(orderNumber);
    if (!order) {
      throw new ApiError(404, "Order not found");
    }

    // Allow access if admin, or if order belongs to requesting user, or if guest (no userId on order)
    const isAdmin = requestingRole === "admin";
    const isOwner =
      requestingUserId && order.userId?.toString() === requestingUserId;
    const isGuestOrder = !order.userId; // guest orders are accessible by orderNumber knowledge

    if (!isAdmin && !isOwner && !isGuestOrder) {
      throw new ApiError(403, "You do not have access to this order");
    }

    return order;
  },

  async updateOrderStatus(
    orderId: string,
    newStatus: Order["orderStatus"],
    note: string | undefined,
    adminId: string
  ): Promise<Order> {
    const existing = await orderRepository.findById(orderId);
    if (!existing) {
      throw new ApiError(404, "Order not found");
    }

    const statusEvent = {
      status: newStatus,
      note,
      changedAt: new Date(),
      changedBy: new ObjectId(adminId),
    };

    const updated = await orderRepository.updateStatus(
      orderId,
      newStatus,
      statusEvent
    );

    if (!updated) {
      throw new ApiError(500, "Failed to update order status");
    }

    return updated;
  },
};
