import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
import type { Cart, CartItem } from "../types/cart.types.js";

export const cartRepository = {
  async findByUserId(userId: string | ObjectId): Promise<Cart | null> {
    const db = await getDb();
    const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
    return db.collection<Cart>("carts").findOne({ userId: objId });
  },

  async findByGuestToken(guestToken: string): Promise<Cart | null> {
    const db = await getDb();
    return db.collection<Cart>("carts").findOne({ guestToken });
  },

  async upsertForUser(userId: string | ObjectId, items: CartItem[]): Promise<Cart> {
    const db = await getDb();
    const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
    const now = new Date();
    const result = await db.collection<Cart>("carts").findOneAndUpdate(
      { userId: objId },
      {
        $set: { items, updatedAt: now },
        $setOnInsert: { userId: objId, guestToken: undefined, _id: new ObjectId() },
      },
      { upsert: true, returnDocument: "after" }
    );
    return result!;
  },

  async upsertForGuest(guestToken: string, items: CartItem[]): Promise<Cart> {
    const db = await getDb();
    const now = new Date();
    const result = await db.collection<Cart>("carts").findOneAndUpdate(
      { guestToken },
      {
        $set: { items, updatedAt: now },
        $setOnInsert: { guestToken, _id: new ObjectId() },
      },
      { upsert: true, returnDocument: "after" }
    );
    return result!;
  },

  async deleteByGuestToken(guestToken: string): Promise<void> {
    const db = await getDb();
    await db.collection("carts").deleteOne({ guestToken });
  },

  async deleteByUserId(userId: string | ObjectId): Promise<void> {
    const db = await getDb();
    const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
    await db.collection("carts").deleteOne({ userId: objId });
  },
};
