import { z } from "zod";
/**
 * Checkout request schema.
 * Items come from the server-side cart — NOT from the request body.
 */
export declare const checkoutSchema: z.ZodObject<{
    shippingAddress: z.ZodObject<{
        fullName: z.ZodString;
        phone: z.ZodString;
        division: z.ZodString;
        district: z.ZodString;
        area: z.ZodString;
        addressLine: z.ZodString;
        label: z.ZodOptional<z.ZodString>;
        isDefault: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        phone: string;
        fullName: string;
        division: string;
        district: string;
        area: string;
        addressLine: string;
        label?: string | undefined;
        isDefault?: boolean | undefined;
    }, {
        phone: string;
        fullName: string;
        division: string;
        district: string;
        area: string;
        addressLine: string;
        label?: string | undefined;
        isDefault?: boolean | undefined;
    }>;
    paymentMethod: z.ZodEnum<["cod", "bkash", "nagad", "card"]>;
    guestContact: z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
        phone: z.ZodString;
        email: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        phone: string;
        email?: string | undefined;
    }, {
        name: string;
        phone: string;
        email?: string | undefined;
    }>>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    shippingAddress: {
        phone: string;
        fullName: string;
        division: string;
        district: string;
        area: string;
        addressLine: string;
        label?: string | undefined;
        isDefault?: boolean | undefined;
    };
    paymentMethod: "cod" | "bkash" | "nagad" | "card";
    guestContact?: {
        name: string;
        phone: string;
        email?: string | undefined;
    } | undefined;
    notes?: string | undefined;
}, {
    shippingAddress: {
        phone: string;
        fullName: string;
        division: string;
        district: string;
        area: string;
        addressLine: string;
        label?: string | undefined;
        isDefault?: boolean | undefined;
    };
    paymentMethod: "cod" | "bkash" | "nagad" | "card";
    guestContact?: {
        name: string;
        phone: string;
        email?: string | undefined;
    } | undefined;
    notes?: string | undefined;
}>;
export declare const updateOrderStatusSchema: z.ZodObject<{
    status: z.ZodEnum<["placed", "confirmed", "shipped", "delivered", "cancelled", "return_requested", "returned"]>;
    note: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled" | "return_requested" | "returned";
    note?: string | undefined;
}, {
    status: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled" | "return_requested" | "returned";
    note?: string | undefined;
}>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
//# sourceMappingURL=order.validator.d.ts.map