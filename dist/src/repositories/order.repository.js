import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
export const orderRepository = {
    async create(orderDoc) {
        const db = await getDb();
        const now = new Date();
        const doc = {
            ...orderDoc,
            createdAt: now,
            updatedAt: now,
        };
        const result = await db.collection("orders").insertOne(doc);
        return { _id: result.insertedId, ...doc };
    },
    async findByUserId(userId) {
        const db = await getDb();
        const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
        return db
            .collection("orders")
            .find({ userId: objId })
            .sort({ createdAt: -1 })
            .toArray();
    },
    async findByOrderNumber(orderNumber) {
        const db = await getDb();
        return db.collection("orders").findOne({ orderNumber });
    },
    async findById(id) {
        const db = await getDb();
        const objId = typeof id === "string" ? new ObjectId(id) : id;
        return db.collection("orders").findOne({ _id: objId });
    },
    async findAll() {
        const db = await getDb();
        return db
            .collection("orders")
            .find({})
            .sort({ createdAt: -1 })
            .toArray();
    },
    /**
     * Update orderStatus and push a new StatusEvent to statusHistory.
     * Never overwrites the statusHistory array — appends only.
     */
    async updateStatus(id, status, statusEvent) {
        const db = await getDb();
        const objId = typeof id === "string" ? new ObjectId(id) : id;
        await db.collection("orders").updateOne({ _id: objId }, {
            $set: { orderStatus: status, updatedAt: new Date() },
            $push: { statusHistory: statusEvent },
        });
        return this.findById(objId);
    },
    async count(filter = {}) {
        const db = await getDb();
        const query = {};
        if (filter.orderStatus) {
            query.orderStatus = filter.orderStatus;
        }
        return db.collection("orders").countDocuments(query);
    },
    async findDeliveredOrderByProduct(userId, productId) {
        const db = await getDb();
        const uId = typeof userId === "string" ? new ObjectId(userId) : userId;
        const pId = typeof productId === "string" ? new ObjectId(productId) : productId;
        return db.collection("orders").findOne({
            userId: uId,
            orderStatus: "delivered",
            "items.productId": pId,
        });
    },
};
//# sourceMappingURL=order.repository.js.map