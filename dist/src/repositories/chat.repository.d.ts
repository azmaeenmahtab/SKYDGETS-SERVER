import { ObjectId } from "mongodb";
export interface ChatSessionDoc {
    _id: ObjectId;
    userId?: ObjectId;
    guestToken?: string;
    title: string;
    lastMessageAt: Date;
    createdAt: Date;
}
export interface ChatMessageDoc {
    _id: ObjectId;
    sessionId: ObjectId;
    role: "user" | "assistant" | "tool";
    content: string;
    toolCalls?: Array<{
        toolName: string;
        args: Record<string, unknown>;
        result: unknown;
    }>;
    createdAt: Date;
}
export declare const chatRepository: {
    createSession(params: {
        userId?: string;
        guestToken?: string;
    }): Promise<ChatSessionDoc>;
    getSession(sessionId: string): Promise<ChatSessionDoc | null>;
    updateSessionLastMessage(sessionId: string): Promise<void>;
    /**
     * Set the session title from the first user message — but only if it's
     * still the default "New Conversation" title (idempotent on subsequent calls).
     */
    updateSessionTitleIfEmpty(sessionId: string, firstUserMessage: string): Promise<void>;
    getMessages(sessionId: string): Promise<ChatMessageDoc[]>;
    saveMessage(sessionId: string, message: {
        role: "user" | "assistant" | "tool";
        content: string;
        toolCalls?: ChatMessageDoc["toolCalls"];
    }): Promise<ChatMessageDoc>;
};
//# sourceMappingURL=chat.repository.d.ts.map