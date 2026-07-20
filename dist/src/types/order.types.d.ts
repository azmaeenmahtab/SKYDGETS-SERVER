import type { ObjectId } from "mongodb";
export interface Address {
    _id?: ObjectId;
    label?: string;
    fullName: string;
    phone: string;
    division: string;
    district: string;
    area: string;
    addressLine: string;
    isDefault?: boolean;
}
export interface OrderItem {
    productId: ObjectId;
    titleSnapshot: string;
    imageSnapshot: string;
    priceSnapshot: number;
    condition: string;
    quantity: number;
}
export interface StatusEvent {
    status: string;
    note?: string;
    changedAt: Date;
    changedBy?: ObjectId;
}
export interface Order {
    _id: ObjectId;
    orderNumber: string;
    userId?: ObjectId;
    guestContact?: {
        name: string;
        phone: string;
        email?: string;
    };
    items: OrderItem[];
    shippingAddress: Address;
    subtotal: number;
    shippingFee: number;
    discount: number;
    total: number;
    paymentMethod: "cod" | "bkash" | "nagad" | "card";
    paymentStatus: "pending" | "paid" | "failed" | "refunded";
    paymentRef?: string;
    orderStatus: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled" | "return_requested" | "returned";
    statusHistory: StatusEvent[];
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=order.types.d.ts.map