import type { Order, Address } from "../types/order.types.js";
export declare const orderService: {
    /**
     * Checkout — creates an order from the current cart.
     * Supports guest checkout (userId is optional).
     * Uses atomic stock decrement to prevent overselling.
     */
    checkout(params: {
        userId?: string;
        guestToken?: string;
        guestContact?: {
            name: string;
            phone: string;
            email?: string;
        };
        shippingAddress: Address;
        paymentMethod: "cod" | "bkash" | "nagad" | "card";
        notes?: string;
    }): Promise<Order>;
    getOrderHistory(userId: string): Promise<Order[]>;
    getAllOrders(): Promise<Order[]>;
    getOrderByNumber(orderNumber: string, requestingUserId?: string, requestingRole?: string): Promise<Order>;
    updateOrderStatus(orderId: string, newStatus: Order["orderStatus"], note: string | undefined, adminId: string): Promise<Order>;
};
//# sourceMappingURL=order.service.d.ts.map