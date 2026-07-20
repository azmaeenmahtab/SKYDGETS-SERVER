import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
import type { Product } from "../types/product.types.js";

export interface ProductFilter {
  categoryPath?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string | string[];
  search?: string;
  status?: string | string[];
}

export const productRepository = {
  async list({
    filter,
    sort,
    page = 1,
    limit = 12,
  }: {
    filter: ProductFilter;
    sort?: string;
    page?: number;
    limit?: number;
  }): Promise<{ items: Product[]; total: number }> {
    const db = await getDb();
    const products = db.collection<Product>("products");

    const query: any = {};

    // 1. Status filter (default to published for public routes)
    if (filter.status) {
      if (Array.isArray(filter.status)) {
        query.status = { $in: filter.status };
      } else {
        query.status = filter.status;
      }
    } else {
      query.status = "published";
    }

    // 2. Category Path prefix match (case-insensitive regex prefix match)
    if (filter.categoryPath) {
      // e.g. starts with "phones-tablets"
      const escapedPath = filter.categoryPath.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      query.categoryPath = { $regex: new RegExp(`^${escapedPath}`) };
    }

    // 3. Price range
    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      query.price = {};
      if (filter.minPrice !== undefined) {
        query.price.$gte = filter.minPrice;
      }
      if (filter.maxPrice !== undefined) {
        query.price.$lte = filter.maxPrice;
      }
    }

    // 4. Condition filter (supports array)
    if (filter.condition) {
      if (Array.isArray(filter.condition)) {
        query.condition = { $in: filter.condition };
      } else {
        query.condition = filter.condition;
      }
    }

    // 5. Text search
    if (filter.search) {
      query.$text = { $search: filter.search };
    }

    // Execute query with pagination and sort
    const skip = (page - 1) * limit;

    let sortOption: any = { createdAt: -1 }; // default newest
    if (sort === "price_asc") {
      sortOption = { price: 1 };
    } else if (sort === "price_desc") {
      sortOption = { price: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    } else if (filter.search) {
      // Sort by text score if searching
      sortOption = { score: { $meta: "textScore" } };
    }

    const cursor = products.find(query);

    if (filter.search) {
      cursor.project({ score: { $meta: "textScore" } });
    }

    const [items, total] = await Promise.all([
      cursor.sort(sortOption).skip(skip).limit(limit).toArray(),
      products.countDocuments(query),
    ]);

    return { items, total };
  },

  async findById(id: string | ObjectId): Promise<Product | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    return db.collection<Product>("products").findOne({ _id: objId });
  },

  async findBySlug(slug: string): Promise<Product | null> {
    const db = await getDb();
    return db.collection<Product>("products").findOne({ slug });
  },

  async create(product: Omit<Product, "_id" | "createdAt" | "updatedAt">): Promise<Product> {
    const db = await getDb();
    const doc: any = {
      ...product,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await db.collection("products").insertOne(doc);
    return {
      _id: result.insertedId,
      ...doc,
    } as Product;
  },

  async update(id: string | ObjectId, update: Partial<Product>): Promise<Product | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    const doc = {
      ...update,
      updatedAt: new Date(),
    };
    await db.collection("products").updateOne({ _id: objId }, { $set: doc });
    return this.findById(objId);
  },

  async softDelete(id: string | ObjectId): Promise<boolean> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    const result = await db.collection("products").updateOne(
      { _id: objId },
      { $set: { status: "archived", updatedAt: new Date() } }
    );
    return result.modifiedCount > 0;
  },

  /**
   * Atomically decrement stock by `quantity` — only succeeds if stock >= quantity.
   * Uses a { stock: { $gte: quantity } } filter to prevent overselling.
   * Returns the UPDATED product document, or null if stock was insufficient.
   */
  async atomicDecrementStock(
    id: string | ObjectId,
    quantity: number
  ): Promise<Product | null> {
    const db = await getDb();
    const objId = typeof id === "string" ? new ObjectId(id) : id;
    const result = await db
      .collection<Product>("products")
      .findOneAndUpdate(
        { _id: objId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity }, $set: { updatedAt: new Date() } },
        { returnDocument: "after" }
      );
    return result ?? null;
  },

  async count(filter: { status?: string | string[] } = {}): Promise<number> {
    const db = await getDb();
    const query: any = {};
    if (filter.status) {
      if (Array.isArray(filter.status)) {
        query.status = { $in: filter.status };
      } else {
        query.status = filter.status;
      }
    }
    return db.collection<Product>("products").countDocuments(query);
  },
};

