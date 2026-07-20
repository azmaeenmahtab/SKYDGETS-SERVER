// Placeholder — chat repository to be implemented in a future prompt.
import { getDb } from "../config/db.js";
export const chatRepository = {
    async getMessages(sessionId) {
        const db = await getDb();
        return db
            .collection("chat_messages")
            .find({ sessionId })
            .sort({ createdAt: 1 })
            .toArray();
    },
    async saveMessage(sessionId, message) {
        const db = await getDb();
        return db.collection("chat_messages").insertOne({
            sessionId,
            ...message,
            createdAt: new Date(),
        });
    },
};
//# sourceMappingURL=chat.repository.js.map