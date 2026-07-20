// Placeholder — order repository to be implemented in a future prompt.
import { getDb } from "../config/db.js";

export const orderRepository = {
  async findByUserId(userId: string) {
    const db = await getDb();
    return db.collection("orders").find({ userId }).toArray();
  },
};
