import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
export const cartRepository = {
    async findByUserId(userId) {
        const db = await getDb();
        const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
        return db.collection("carts").findOne({ userId: objId });
    },
    async findByGuestToken(guestToken) {
        const db = await getDb();
        return db.collection("carts").findOne({ guestToken });
    },
    async upsertForUser(userId, items) {
        const db = await getDb();
        const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
        const now = new Date();
        const result = await db.collection("carts").findOneAndUpdate({ userId: objId }, {
            $set: { items, updatedAt: now },
            $setOnInsert: { userId: objId, guestToken: undefined, _id: new ObjectId() },
        }, { upsert: true, returnDocument: "after" });
        return result;
    },
    async upsertForGuest(guestToken, items) {
        const db = await getDb();
        const now = new Date();
        const result = await db.collection("carts").findOneAndUpdate({ guestToken }, {
            $set: { items, updatedAt: now },
            $setOnInsert: { guestToken, _id: new ObjectId() },
        }, { upsert: true, returnDocument: "after" });
        return result;
    },
    async deleteByGuestToken(guestToken) {
        const db = await getDb();
        await db.collection("carts").deleteOne({ guestToken });
    },
    async deleteByUserId(userId) {
        const db = await getDb();
        const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
        await db.collection("carts").deleteOne({ userId: objId });
    },
};
//# sourceMappingURL=cart.repository.js.map