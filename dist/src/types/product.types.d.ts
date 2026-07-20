import type { ObjectId } from "mongodb";
export interface ProductImage {
    url: string;
    alt: string;
    isPrimary: boolean;
    order: number;
}
export interface Product {
    _id: ObjectId;
    title: string;
    slug: string;
    shortDescription: string;
    description: string;
    categoryId: ObjectId;
    categoryPath: string;
    brand?: string;
    price: number;
    compareAtPrice?: number;
    condition: "new" | "like_new" | "good" | "fair" | "for_parts";
    attributes: Record<string, string | number | boolean>;
    images: ProductImage[];
    stock: number;
    status: "draft" | "published" | "archived" | "sold_out";
    source: "manual" | "ai_listing_assistant";
    aiDraftId?: ObjectId;
    ratingAvg: number;
    ratingCount: number;
    viewCount: number;
    createdBy: ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=product.types.d.ts.map