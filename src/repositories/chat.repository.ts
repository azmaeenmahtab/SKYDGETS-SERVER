// Placeholder — chat repository to be implemented in a future prompt.
import { getDb } from "../config/db.js";
import type { ObjectId } from "mongodb";

export const chatRepository = {
  async getMessages(sessionId: string) {
    const db = await getDb();
    return db
      .collection("chat_messages")
      .find({ sessionId })
      .sort({ createdAt: 1 })
      .toArray();
  },
  async saveMessage(
    sessionId: string,
    message: { role: string; content: string }
  ) {
    const db = await getDb();
    return db.collection("chat_messages").insertOne({
      sessionId,
      ...message,
      createdAt: new Date(),
    });
  },
};
