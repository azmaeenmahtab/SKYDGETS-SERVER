export declare const chatController: {
    /**
     * POST /chat/sessions
     * Creates a new chat session. If authenticated, ties it to the user.
     * Otherwise generates (or reuses) a guestToken cookie.
     */
    createSession: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
    /**
     * GET /chat/sessions/:id/messages
     * Returns the full message history for a session.
     * Validates that the session belongs to the requesting user/guest.
     */
    getMessages: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
    /**
     * POST /chat/sessions/:id/messages
     * Sends a user message and streams the assistant response via SSE.
     *
     * SSE event types emitted:
     *   event: token       data: { text: "..." }
     *   event: suggestions data: { suggestions: ["...", "...", "..."] }
     *   event: done        data: {}
     */
    sendMessage: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
};
//# sourceMappingURL=chat.controller.d.ts.map