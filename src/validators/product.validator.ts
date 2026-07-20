import { z } from "zod";

export const productImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().default("Product image"),
  isPrimary: z.boolean().default(false),
  order: z.number().int().default(0),
});

export const createProductSchema = z.object({
  title: z.string().min(3).max(200),
  shortDescription: z.string().max(500),
  description: z.string().min(10),
  categoryId: z.string().min(1),
  brand: z.string().optional(),
  price: z.number().int().positive(), // stored as integer paisa/poisha
  compareAtPrice: z.number().int().positive().optional(),
  condition: z.enum(["new", "like_new", "good", "fair", "for_parts"]),
  attributes: z.record(z.union([z.string(), z.number(), z.boolean()])).default({}),
  images: z.array(productImageSchema).min(1, "At least one image is required"),
  stock: z.number().int().nonnegative().default(1),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
