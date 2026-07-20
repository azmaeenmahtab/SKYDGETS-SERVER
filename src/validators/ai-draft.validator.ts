import { z } from "zod";

export const createDraftSchema = z.object({
  rawImages: z
    .array(z.string().url("Each image must be a valid URL"))
    .min(1, "At least one image is required"),
  rawNotes: z.string().max(1000).optional(),
});

export const updateDraftSchema = z.object({
  suggestedTitle: z.string().min(3).max(200).optional(),
  suggestedDescription: z.string().min(10).optional(),
  suggestedCategoryId: z.string().min(1).optional(),
  suggestedAttributes: z
    .record(z.union([z.string(), z.number(), z.boolean()]))
    .optional(),
  detectedConditionGrade: z
    .enum(["new", "like_new", "good", "fair", "for_parts"])
    .optional(),
  price: z.number().int().positive().optional(),
  brand: z.string().optional(),
  shortDescription: z.string().max(500).optional(),
});

export type CreateDraftInput = z.infer<typeof createDraftSchema>;
export type UpdateDraftInput = z.infer<typeof updateDraftSchema>;
