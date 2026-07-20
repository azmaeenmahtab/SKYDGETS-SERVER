import { ObjectId } from "mongodb";
import type { Cart, CartItem } from "../types/cart.types.js";
export declare const cartRepository: {
    findByUserId(userId: string | ObjectId): Promise<Cart | null>;
    findByGuestToken(guestToken: string): Promise<Cart | null>;
    upsertForUser(userId: string | ObjectId, items: CartItem[]): Promise<Cart>;
    upsertForGuest(guestToken: string, items: CartItem[]): Promise<Cart>;
    deleteByGuestToken(guestToken: string): Promise<void>;
    deleteByUserId(userId: string | ObjectId): Promise<void>;
};
//# sourceMappingURL=cart.repository.d.ts.map