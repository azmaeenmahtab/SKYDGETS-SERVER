import { z } from "zod";
export declare const contactMessageSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
    email: string;
    name: string;
}, {
    message: string;
    email: string;
    name: string;
}>;
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
//# sourceMappingURL=contact.validator.d.ts.map