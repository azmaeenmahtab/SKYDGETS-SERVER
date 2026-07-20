import type { Response } from "express";
export interface RequestingUser {
    id: string;
    role: "customer" | "admin";
}
export declare const chatAgentService: {
    /**
     * Main entry point called by the controller.
     * Runs the full agentic loop and streams the response via SSE.
     *
     * @param sessionId - DB session id
     * @param userMessage - the user's latest message text
     * @param requestingUser - null if guest
     * @param res - Express response for SSE streaming
     */
    runChatAgent(sessionId: string, userMessage: string, requestingUser: RequestingUser | null, res: Response): Promise<void>;
};
//# sourceMappingURL=chat-agent.service.d.ts.map