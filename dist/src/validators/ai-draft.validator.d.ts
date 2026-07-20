import { z } from "zod";
export declare const createDraftSchema: z.ZodObject<{
    rawImages: z.ZodArray<z.ZodString, "many">;
    rawNotes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    rawImages: string[];
    rawNotes?: string | undefined;
}, {
    rawImages: string[];
    rawNotes?: string | undefined;
}>;
export declare const updateDraftSchema: z.ZodObject<{
    suggestedTitle: z.ZodOptional<z.ZodString>;
    suggestedDescription: z.ZodOptional<z.ZodString>;
    suggestedCategoryId: z.ZodOptional<z.ZodString>;
    suggestedAttributes: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean]>>>;
    detectedConditionGrade: z.ZodOptional<z.ZodEnum<["new", "like_new", "good", "fair", "for_parts"]>>;
    price: z.ZodOptional<z.ZodNumber>;
    brand: z.ZodOptional<z.ZodString>;
    shortDescription: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    price?: number | undefined;
    brand?: string | undefined;
    shortDescription?: string | undefined;
    detectedConditionGrade?: "new" | "like_new" | "good" | "fair" | "for_parts" | undefined;
    suggestedCategoryId?: string | undefined;
    suggestedAttributes?: Record<string, string | number | boolean> | undefined;
    suggestedTitle?: string | undefined;
    suggestedDescription?: string | undefined;
}, {
    price?: number | undefined;
    brand?: string | undefined;
    shortDescription?: string | undefined;
    detectedConditionGrade?: "new" | "like_new" | "good" | "fair" | "for_parts" | undefined;
    suggestedCategoryId?: string | undefined;
    suggestedAttributes?: Record<string, string | number | boolean> | undefined;
    suggestedTitle?: string | undefined;
    suggestedDescription?: string | undefined;
}>;
export type CreateDraftInput = z.infer<typeof createDraftSchema>;
export type UpdateDraftInput = z.infer<typeof updateDraftSchema>;
//# sourceMappingURL=ai-draft.validator.d.ts.map