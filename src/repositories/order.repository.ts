import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
import type { Order, StatusEvent } from "../types/order.types.js";

export const orderRepository = {
  async create(
    orderDoc: Omit<Order, "_id" | "createdAt" | "updatedAt">
  ): Promise<Order> {
    const db = await getDb();
    const now = new Date();
    const doc: any = {
      ...orderDoc,
      createdAt: now,
      updatedAt: now,
    };
    const result = await db.collection("orders").insertOne(doc);
    return { _id: result.insertedId, ...doc } as Order;
  },

  async findByUserId(userId: string | ObjectId): Promise<Order[]> {
    const db = await getDb();
    const objId = typeof userId === "string" ? new ObjectId(userId) : userId;
    return db
      .collection<Order>("orders")
      .find({ userId: objId })
      .sort({ createdAt: -1 })
      .toArray();
  },

  async findByOrderNumber(orderNumber: string): Promise<Order | null> {
    const db = await getDb();
    return db.collection<Order>("orders").findOne({ orderNumber });
  },

  async findById(id: string | ObjectId): Promise<Order | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    return db.collection<Order>("orders").findOne({ _id: objId });
  },

  async findAll(): Promise<Order[]> {
    const db = await getDb();
    return db
      .collection<Order>("orders")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
  },

  /**
   * Update orderStatus and push a new StatusEvent to statusHistory.
   * Never overwrites the statusHistory array — appends only.
   */
  async updateStatus(
    id: string | ObjectId,
    status: Order["orderStatus"],
    statusEvent: StatusEvent
  ): Promise<Order | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    await db.collection<Order>("orders").updateOne(
      { _id: objId },
      {
        $set: { orderStatus: status, updatedAt: new Date() },
        $push: { statusHistory: statusEvent },
      }
    );
    return this.findById(objId);
  },

  async count(filter: { orderStatus?: Order["orderStatus"] } = {}): Promise<number> {
    const db = await getDb();
    const query: any = {};
    if (filter.orderStatus) {
      query.orderStatus = filter.orderStatus;
    }
    return db.collection<Order>("orders").countDocuments(query);
  },

  async findDeliveredOrderByProduct(
    userId: string | ObjectId,
    productId: string | ObjectId
  ): Promise<Order | null> {
    const db = await getDb();
    const uId = typeof userId === "string" ? new ObjectId(userId) : userId;
    const pId = typeof productId === "string" ? new ObjectId(productId) : productId;
    return db.collection<Order>("orders").findOne({
      userId: uId,
      orderStatus: "delivered",
      "items.productId": pId,
    });
  },
};


