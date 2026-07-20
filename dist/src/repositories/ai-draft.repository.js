import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
export const aiDraftRepository = {
    async create(doc) {
        const db = await getDb();
        const now = new Date();
        const insertDoc = {
            ...doc,
            createdAt: now,
            updatedAt: now,
        };
        const result = await db.collection("ai_listing_drafts").insertOne(insertDoc);
        return {
            _id: result.insertedId,
            ...insertDoc,
        };
    },
    async findById(id) {
        const db = await getDb();
        const objId = typeof id === "string" ? new ObjectId(id) : id;
        return db
            .collection("ai_listing_drafts")
            .findOne({ _id: objId });
    },
    async findAll(filter) {
        const db = await getDb();
        const query = {};
        if (filter?.status) {
            query.status = filter.status;
        }
        return db
            .collection("ai_listing_drafts")
            .find(query)
            .sort({ createdAt: -1 })
            .toArray();
    },
    async update(id, updates) {
        const db = await getDb();
        const objId = typeof id === "string" ? new ObjectId(id) : id;
        const doc = {
            ...updates,
            updatedAt: new Date(),
        };
        // Remove _id from updates to avoid immutable field error
        delete doc._id;
        await db
            .collection("ai_listing_drafts")
            .updateOne({ _id: objId }, { $set: doc });
        return this.findById(objId);
    },
    async findPendingReview() {
        const db = await getDb();
        return db
            .collection("ai_listing_drafts")
            .find({ status: "ready_for_review" })
            .sort({ createdAt: -1 })
            .toArray();
    },
};
//# sourceMappingURL=ai-draft.repository.js.map