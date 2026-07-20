import type { Request, Response } from "express";
import { reviewService } from "../services/review.service.js";
import { ApiError } from "../utils/ApiError.js";

export const reviewController = {
  create: async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new ApiError(401, "You must be logged in to leave a review");
    }

    const { productId } = req.params;
    const { rating, comment, images } = req.body;

    const review = await reviewService.createReview(
      req.user.id,
      productId as string,
      rating,
      comment,
      images
    );

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  },

  list: async (req: Request, res: Response): Promise<void> => {
    const { productId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const { items, total } = await reviewService.getProductReviews(
      productId as string,
      page,
      limit
    );

    res.status(200).json({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  },

  checkEligibility: async (req: Request, res: Response): Promise<void> => {
    // If not authenticated, return false eligibility cleanly instead of 401 error
    if (!req.user) {
      res.status(200).json({ eligible: false, message: "Not logged in" });
      return;
    }

    const { productId } = req.params;
    const result = await reviewService.checkReviewEligibility(
      req.user.id,
      productId as string
    );

    res.status(200).json(result);
  },
};
