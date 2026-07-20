import type { ObjectId } from "mongodb";

export interface Review {
  _id: ObjectId;
  productId: ObjectId;
  userId: ObjectId;
  orderId: ObjectId;             // proof of purchase — only allow reviews tied to a delivered order
  rating: number;                // 1–5
  comment: string;
  images?: string[];
  isVerifiedPurchase: boolean;
  createdAt: Date;
  updatedAt: Date;
}
