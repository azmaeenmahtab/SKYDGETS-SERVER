import { getDb } from "../config/db.js";
import { ObjectId } from "mongodb";
export const reviewRepository = {
    async create(review) {
        const db = await getDb();
        const now = new Date();
        const doc = {
            ...review,
            productId: typeof review.productId === "string" ? new ObjectId(review.productId) : review.productId,
            userId: typeof review.userId === "string" ? new ObjectId(review.userId) : review.userId,
            orderId: typeof review.orderId === "string" ? new ObjectId(review.orderId) : review.orderId,
            createdAt: now,
            updatedAt: now,
        };
        const result = await db.collection("reviews").insertOne(doc);
        return {
            _id: result.insertedId,
            ...doc,
        };
    },
    async findByProductId(productId, page = 1, limit = 10) {
        const db = await getDb();
        const prodId = typeof productId === "string" ? new ObjectId(productId) : productId;
        const skip = (page - 1) * limit;
        const query = { productId: prodId };
        const reviewsCollection = db.collection("reviews");
        const [items, total] = await Promise.all([
            reviewsCollection
                .aggregate([
                { $match: query },
                { $sort: { createdAt: -1 } },
                { $skip: skip },
                { $limit: limit },
                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $project: {
                        _id: 1,
                        productId: 1,
                        userId: 1,
                        orderId: 1,
                        rating: 1,
                        comment: 1,
                        images: 1,
                        isVerifiedPurchase: 1,
                        createdAt: 1,
                        updatedAt: 1,
                        user: {
                            name: 1,
                            avatarUrl: 1,
                        },
                    },
                },
            ])
                .toArray(),
            reviewsCollection.countDocuments(query),
        ]);
        return { items, total };
    },
    async hasUserReviewedProduct(userId, productId) {
        const db = await getDb();
        const uId = typeof userId === "string" ? new ObjectId(userId) : userId;
        const pId = typeof productId === "string" ? new ObjectId(productId) : productId;
        const count = await db.collection("reviews").countDocuments({
            userId: uId,
            productId: pId,
        });
        return count > 0;
    },
    async getProductRatingSummary(productId) {
        const db = await getDb();
        const pId = typeof productId === "string" ? new ObjectId(productId) : productId;
        const result = await db
            .collection("reviews")
            .aggregate([
            { $match: { productId: pId } },
            {
                $group: {
                    _id: null,
                    ratingAvg: { $avg: "$rating" },
                    ratingCount: { $sum: 1 },
                },
            },
        ])
            .toArray();
        if (result.length === 0) {
            return { ratingAvg: 0, ratingCount: 0 };
        }
        // Round ratingAvg to 1 decimal place
        return {
            ratingAvg: Math.round(result[0].ratingAvg * 10) / 10,
            ratingCount: result[0].ratingCount,
        };
    },
};
//# sourceMappingURL=review.repository.js.map