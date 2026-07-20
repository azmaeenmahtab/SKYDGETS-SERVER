import { z } from "zod";

const addressSchema = z.object({
  fullName: z.string().min(1),
  phone: z.string().min(1),
  division: z.string().min(1),
  district: z.string().min(1),
  area: z.string().min(1),
  addressLine: z.string().min(1),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  shippingAddress: addressSchema,
  paymentMethod: z.enum(["cod", "bkash", "nagad", "card"]),
  notes: z.string().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
