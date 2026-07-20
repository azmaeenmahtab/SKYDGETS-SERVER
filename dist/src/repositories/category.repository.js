import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
export const categoryRepository = {
    async findAll() {
        const db = await getDb();
        return db.collection("categories").find({}).sort({ sortOrder: 1 }).toArray();
    },
    async findBySlug(slug) {
        const db = await getDb();
        return db.collection("categories").findOne({ slug });
    },
    async findById(id) {
        const db = await getDb();
        const objId = typeof id === "string" ? new ObjectId(id) : id;
        return db.collection("categories").findOne({ _id: objId });
    },
    async findLeafCategories() {
        const db = await getDb();
        return db
            .collection("categories")
            .find({ parentId: { $ne: null } })
            .sort({ sortOrder: 1 })
            .toArray();
    },
    async count() {
        const db = await getDb();
        return db.collection("categories").countDocuments({ isActive: true });
    },
};
//# sourceMappingURL=category.repository.js.map