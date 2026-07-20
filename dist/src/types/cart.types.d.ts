import type { ObjectId } from "mongodb";
export interface CartItem {
    productId: ObjectId;
    quantity: number;
    priceAtAdd: number;
    addedAt: Date;
}
export interface Cart {
    _id: ObjectId;
    userId?: ObjectId;
    guestToken?: string;
    items: CartItem[];
    updatedAt: Date;
}
//# sourceMappingURL=cart.types.d.ts.map