import type { ObjectId } from "mongodb";
export interface Review {
    _id: ObjectId;
    productId: ObjectId;
    userId: ObjectId;
    orderId: ObjectId;
    rating: number;
    comment: string;
    images?: string[];
    isVerifiedPurchase: boolean;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=review.types.d.ts.map