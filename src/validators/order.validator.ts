import { z } from "zod";

const addressSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  phone: z.string().min(1, "Phone number is required"),
  division: z.string().min(1, "Division is required"),
  district: z.string().min(1, "District is required"),
  area: z.string().min(1, "Area is required"),
  addressLine: z.string().min(1, "Address line is required"),
  label: z.string().optional(),
  isDefault: z.boolean().optional(),
});

const guestContactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email().optional(),
});

/**
 * Checkout request schema.
 * Items come from the server-side cart — NOT from the request body.
 */
export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  paymentMethod: z.enum(["cod", "bkash", "nagad", "card"]),
  guestContact: guestContactSchema.optional(),
  notes: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "placed",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
    "return_requested",
    "returned",
  ]),
  note: z.string().optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
