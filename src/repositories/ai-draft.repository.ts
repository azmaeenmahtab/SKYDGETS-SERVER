import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
import type { AIListingDraft, AIListingDraftStatus } from "../types/ai-draft.types.js";

export const aiDraftRepository = {
  async create(
    doc: Omit<AIListingDraft, "_id" | "createdAt" | "updatedAt">
  ): Promise<AIListingDraft> {
    const db = await getDb();
    const now = new Date();
    const insertDoc: any = {
      ...doc,
      createdAt: now,
      updatedAt: now,
    };
    const result = await db.collection("ai_listing_drafts").insertOne(insertDoc);
    return {
      _id: result.insertedId,
      ...insertDoc,
    } as AIListingDraft;
  },

  async findById(id: string | ObjectId): Promise<AIListingDraft | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    return db
      .collection<AIListingDraft>("ai_listing_drafts")
      .findOne({ _id: objId });
  },

  async findAll(filter?: {
    status?: AIListingDraftStatus;
  }): Promise<AIListingDraft[]> {
    const db = await getDb();
    const query: any = {};
    if (filter?.status) {
      query.status = filter.status;
    }
    return db
      .collection<AIListingDraft>("ai_listing_drafts")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();
  },

  async update(
    id: string | ObjectId,
    updates: Partial<AIListingDraft>
  ): Promise<AIListingDraft | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    const doc = {
      ...updates,
      updatedAt: new Date(),
    };
    // Remove _id from updates to avoid immutable field error
    delete (doc as any)._id;
    await db
      .collection("ai_listing_drafts")
      .updateOne({ _id: objId }, { $set: doc });
    return this.findById(objId);
  },

  async findPendingReview(): Promise<AIListingDraft[]> {
    const db = await getDb();
    return db
      .collection<AIListingDraft>("ai_listing_drafts")
      .find({ status: "ready_for_review" })
      .sort({ createdAt: -1 })
      .toArray();
  },
};
