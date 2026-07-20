import { ObjectId } from "mongodb";
import type { Review } from "../types/review.types.js";
export declare const reviewRepository: {
    create(review: Omit<Review, "_id" | "createdAt" | "updatedAt">): Promise<Review>;
    findByProductId(productId: string | ObjectId, page?: number, limit?: number): Promise<{
        items: any[];
        total: number;
    }>;
    hasUserReviewedProduct(userId: string | ObjectId, productId: string | ObjectId): Promise<boolean>;
    getProductRatingSummary(productId: string | ObjectId): Promise<{
        ratingAvg: number;
        ratingCount: number;
    }>;
};
//# sourceMappingURL=review.repository.d.ts.map