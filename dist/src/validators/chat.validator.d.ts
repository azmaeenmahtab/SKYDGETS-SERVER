import { z } from "zod";
export declare const sendMessageSchema: z.ZodObject<{
    sessionId: z.ZodString;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
    sessionId: string;
}, {
    message: string;
    sessionId: string;
}>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
//# sourceMappingURL=chat.validator.d.ts.map