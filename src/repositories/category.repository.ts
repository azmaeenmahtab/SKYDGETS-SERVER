import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
import type { Category } from "../types/category.types.js";

export const categoryRepository = {
  async findAll(): Promise<Category[]> {
    const db = await getDb();
    return db.collection<Category>("categories").find({}).sort({ sortOrder: 1 }).toArray();
  },

  async findBySlug(slug: string): Promise<Category | null> {
    const db = await getDb();
    return db.collection<Category>("categories").findOne({ slug });
  },

  async findById(id: string | ObjectId): Promise<Category | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    return db.collection<Category>("categories").findOne({ _id: objId });
  },

  async findLeafCategories(): Promise<Category[]> {
    const db = await getDb();
    return db
      .collection<Category>("categories")
      .find({ parentId: { $ne: null } })
      .sort({ sortOrder: 1 })
      .toArray();
  },

  async count(): Promise<number> {
    const db = await getDb();
    return db.collection<Category>("categories").countDocuments({ isActive: true });
  },
};

