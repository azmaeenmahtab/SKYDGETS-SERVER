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
export declare const productRepository: {
    list({ filter, sort, page, limit, }: {
        filter: ProductFilter;
        sort?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: Product[];
        total: number;
    }>;
    findById(id: string | ObjectId): Promise<Product | null>;
    findBySlug(slug: string): Promise<Product | null>;
    create(product: Omit<Product, "_id" | "createdAt" | "updatedAt">): Promise<Product>;
    update(id: string | ObjectId, update: Partial<Product>): Promise<Product | null>;
    softDelete(id: string | ObjectId): Promise<boolean>;
    /**
     * Atomically decrement stock by `quantity` — only succeeds if stock >= quantity.
     * Uses a { stock: { $gte: quantity } } filter to prevent overselling.
     * Returns the UPDATED product document, or null if stock was insufficient.
     */
    atomicDecrementStock(id: string | ObjectId, quantity: number): Promise<Product | null>;
    count(filter?: {
        status?: string | string[];
    }): Promise<number>;
};
//# sourceMappingURL=product.repository.d.ts.map