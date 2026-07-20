import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";

export interface ContactMessage {
  _id?: ObjectId;
  name: string;
  email: string;
  message: string;
  createdAt?: Date;
}

export const contactRepository = {
  async save(message: Omit<ContactMessage, "_id" | "createdAt">): Promise<ContactMessage> {
    const db = await getDb();
    const doc = {
      ...message,
      createdAt: new Date(),
    };
    const result = await db.collection("contact_messages").insertOne(doc);
    return {
      _id: result.insertedId,
      ...doc,
    };
  },
};
