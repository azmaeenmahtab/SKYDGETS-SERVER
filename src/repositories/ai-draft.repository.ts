// Placeholder — AI draft repository to be implemented in a future prompt.
import { getDb } from "../config/db.js";

export const aiDraftRepository = {
  async findPendingReview() {
    const db = await getDb();
    return db
      .collection("ai_listing_drafts")
      .find({ status: "ready_for_review" })
      .sort({ createdAt: -1 })
      .toArray();
  },
};
