export declare const chatRepository: {
    getMessages(sessionId: string): Promise<import("mongodb").WithId<import("bson").Document>[]>;
    saveMessage(sessionId: string, message: {
        role: string;
        content: string;
    }): Promise<import("mongodb").InsertOneResult<import("bson").Document>>;
};
//# sourceMappingURL=chat.repository.d.ts.map