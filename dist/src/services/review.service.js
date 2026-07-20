import { ObjectId } from "mongodb";
import { reviewRepository } from "../repositories/review.repository.js";
import { orderRepository } from "../repositories/order.repository.js";
import { productRepository } from "../repositories/product.repository.js";
import { ApiError } from "../utils/ApiError.js";
export const reviewService = {
    async createReview(userId, productId, rating, comment, images) {
        const uId = typeof userId === "string" ? new ObjectId(userId) : userId;
        const pId = typeof productId === "string" ? new ObjectId(productId) : productId;
        // 1. Verify if the product exists
        const product = await productRepository.findById(pId);
        if (!product) {
            throw new ApiError(404, "Product not found");
        }
        // 2. Check if the user has already reviewed this product
        const alreadyReviewed = await reviewRepository.hasUserReviewedProduct(uId, pId);
        if (alreadyReviewed) {
            throw new ApiError(400, "You have already reviewed this product");
        }
        // 3. Verify user has a delivered order for this product
        const order = await orderRepository.findDeliveredOrderByProduct(uId, pId);
        if (!order) {
            throw new ApiError(400, "You can only review products you have purchased and received");
        }
        // 4. Save review
        const review = await reviewRepository.create({
            productId: pId,
            userId: uId,
            orderId: order._id,
            rating,
            comment,
            images,
            isVerifiedPurchase: true,
        });
        // 5. Recompute rating statistics on product
        const { ratingAvg, ratingCount } = await reviewRepository.getProductRatingSummary(pId);
        await productRepository.update(pId, {
            ratingAvg,
            ratingCount,
        });
        return review;
    },
    async getProductReviews(productId, page = 1, limit = 10) {
        return reviewRepository.findByProductId(productId, page, limit);
    },
    async checkReviewEligibility(userId, productId) {
        const uId = typeof userId === "string" ? new ObjectId(userId) : userId;
        const pId = typeof productId === "string" ? new ObjectId(productId) : productId;
        const alreadyReviewed = await reviewRepository.hasUserReviewedProduct(uId, pId);
        if (alreadyReviewed) {
            return { eligible: false, message: "You have already reviewed this product" };
        }
        const order = await orderRepository.findDeliveredOrderByProduct(uId, pId);
        if (!order) {
            return { eligible: false, message: "You must have a delivered order for this product to review it" };
        }
        return { eligible: true };
    },
};
//# sourceMappingURL=review.service.js.map