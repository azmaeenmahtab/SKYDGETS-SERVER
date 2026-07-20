import { getDb } from "../config/db.js";
export const contactRepository = {
    async save(message) {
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
//# sourceMappingURL=contact.repository.js.map