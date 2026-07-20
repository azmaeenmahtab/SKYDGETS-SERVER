import { ObjectId } from "mongodb";
import type { Review } from "../types/review.types.js";
export declare const reviewService: {
    createReview(userId: string | ObjectId, productId: string | ObjectId, rating: number, comment: string, images?: string[]): Promise<Review>;
    getProductReviews(productId: string | ObjectId, page?: number, limit?: number): Promise<{
        items: Review[];
        total: number;
    }>;
    checkReviewEligibility(userId: string | ObjectId, productId: string | ObjectId): Promise<{
        eligible: boolean;
        message?: string;
    }>;
};
//# sourceMappingURL=review.service.d.ts.map