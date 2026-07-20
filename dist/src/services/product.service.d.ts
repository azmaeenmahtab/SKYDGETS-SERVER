import { ObjectId } from "mongodb";
import type { Product } from "../types/product.types.js";
import type { CreateProductInput, UpdateProductInput } from "../validators/product.validator.js";
export declare const productService: {
    validateProductAttributes(categoryId: string | ObjectId, attributes: Record<string, string | number | boolean>): Promise<void>;
    generateUniqueSlug(title: string): Promise<string>;
    createProduct(input: CreateProductInput, adminUserId: string | ObjectId): Promise<Product>;
    updateProduct(id: string | ObjectId, input: UpdateProductInput): Promise<Product | null>;
    listProducts(query: {
        categoryPath?: string;
        minPrice?: number;
        maxPrice?: number;
        condition?: string | string[];
        search?: string;
        status?: string | string[];
        sort?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        items: Product[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getProductBySlug(slug: string): Promise<Product>;
    softDelete(id: string | ObjectId): Promise<boolean>;
};
//# sourceMappingURL=product.service.d.ts.map