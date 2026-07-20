import { z } from "zod";
export declare const createReviewSchema: z.ZodObject<{
    rating: z.ZodNumber;
    comment: z.ZodString;
    images: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    comment: string;
    rating: number;
    images?: string[] | undefined;
}, {
    comment: string;
    rating: number;
    images?: string[] | undefined;
}>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
//# sourceMappingURL=review.validator.d.ts.map