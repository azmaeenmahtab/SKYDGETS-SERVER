/**
 * Chat Repository — the ONLY place raw MongoDB driver calls for chat happen.
 *
 * Collections:
 *   chat_sessions  — one doc per conversation (small, for listing history)
 *   chat_messages  — one doc per message (scales independently)
 */
import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
export const chatRepository = {
    // ── Sessions ───────────────────────────────────────────────────────────────
    async createSession(params) {
        const db = await getDb();
        const now = new Date();
        const doc = {
            ...(params.userId ? { userId: new ObjectId(params.userId) } : {}),
            ...(params.guestToken ? { guestToken: params.guestToken } : {}),
            title: "New Conversation",
            lastMessageAt: now,
            createdAt: now,
        };
        const result = await db.collection("chat_sessions").insertOne(doc);
        return { _id: result.insertedId, ...doc };
    },
    async getSession(sessionId) {
        const db = await getDb();
        let objId;
        try {
            objId = new ObjectId(sessionId);
        }
        catch {
            return null;
        }
        return db
            .collection("chat_sessions")
            .findOne({ _id: objId });
    },
    async updateSessionLastMessage(sessionId) {
        const db = await getDb();
        let objId;
        try {
            objId = new ObjectId(sessionId);
        }
        catch {
            return;
        }
        await db
            .collection("chat_sessions")
            .updateOne({ _id: objId }, { $set: { lastMessageAt: new Date() } });
    },
    /**
     * Set the session title from the first user message — but only if it's
     * still the default "New Conversation" title (idempotent on subsequent calls).
     */
    async updateSessionTitleIfEmpty(sessionId, firstUserMessage) {
        const db = await getDb();
        let objId;
        try {
            objId = new ObjectId(sessionId);
        }
        catch {
            return;
        }
        // Derive a short title from the first message (max 60 chars)
        const title = firstUserMessage.length > 60
            ? firstUserMessage.substring(0, 57) + "..."
            : firstUserMessage;
        await db.collection("chat_sessions").updateOne({ _id: objId, title: "New Conversation" }, { $set: { title } });
    },
    // ── Messages ───────────────────────────────────────────────────────────────
    async getMessages(sessionId) {
        const db = await getDb();
        let objId;
        try {
            objId = new ObjectId(sessionId);
        }
        catch {
            return [];
        }
        return db
            .collection("chat_messages")
            .find({ sessionId: objId })
            .sort({ createdAt: 1 })
            .toArray();
    },
    async saveMessage(sessionId, message) {
        const db = await getDb();
        let objId;
        try {
            objId = new ObjectId(sessionId);
        }
        catch {
            throw new Error("Invalid sessionId");
        }
        const now = new Date();
        const doc = {
            sessionId: objId,
            role: message.role,
            content: message.content,
            ...(message.toolCalls ? { toolCalls: message.toolCalls } : {}),
            createdAt: now,
        };
        const result = await db.collection("chat_messages").insertOne(doc);
        // Also bump session's lastMessageAt
        await this.updateSessionLastMessage(sessionId);
        return { _id: result.insertedId, ...doc };
    },
};
//# sourceMappingURL=chat.repository.js.map