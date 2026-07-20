import { ObjectId } from "mongodb";
import type { Category } from "../types/category.types.js";
export declare const categoryRepository: {
    findAll(): Promise<Category[]>;
    findBySlug(slug: string): Promise<Category | null>;
    findById(id: string | ObjectId): Promise<Category | null>;
    findLeafCategories(): Promise<Category[]>;
    count(): Promise<number>;
};
//# sourceMappingURL=category.repository.d.ts.map