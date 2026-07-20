import type { ObjectId } from "mongodb";

export interface CartItem {
  productId: ObjectId;
  quantity: number;
  priceAtAdd: number; // snapshot — product price may change before checkout (in poisha)
  addedAt: Date;
}

export interface Cart {
  _id: ObjectId;
  userId?: ObjectId; // null for guest carts
  guestToken?: string; // cookie-based id for guest checkout
  items: CartItem[];
  updatedAt: Date;
}
