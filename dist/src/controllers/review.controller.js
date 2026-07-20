import { reviewService } from "../services/review.service.js";
import { ApiError } from "../utils/ApiError.js";
export const reviewController = {
    create: async (req, res) => {
        if (!req.user) {
            throw new ApiError(401, "You must be logged in to leave a review");
        }
        const { productId } = req.params;
        const { rating, comment, images } = req.body;
        const review = await reviewService.createReview(req.user.id, productId, rating, comment, images);
        res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            data: review,
        });
    },
    list: async (req, res) => {
        const { productId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { items, total } = await reviewService.getProductReviews(productId, page, limit);
        res.status(200).json({
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        });
    },
    checkEligibility: async (req, res) => {
        // If not authenticated, return false eligibility cleanly instead of 401 error
        if (!req.user) {
            res.status(200).json({ eligible: false, message: "Not logged in" });
            return;
        }
        const { productId } = req.params;
        const result = await reviewService.checkReviewEligibility(req.user.id, productId);
        res.status(200).json(result);
    },
};
//# sourceMappingURL=review.controller.js.map