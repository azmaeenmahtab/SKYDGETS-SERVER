import { z } from "zod";

export const createReviewSchema = z.object({
  rating: z.number().int().min(1, "Rating must be at least 1").max(5, "Rating cannot be more than 5"),
  comment: z.string().min(3, "Comment must be at least 3 characters").max(1000, "Comment cannot exceed 1000 characters"),
  images: z.array(z.string().url()).optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
