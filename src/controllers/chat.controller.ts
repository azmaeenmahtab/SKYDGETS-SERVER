/**
 * Chat Controller — parse req/res, call chatAgentService, shape response.
 * Layer rule: never imports repositories directly.
 *
 * Routes handled:
 *   POST /chat/sessions             → createSession
 *   GET  /chat/sessions/:id/messages → getMessages
 *   POST /chat/sessions/:id/messages → sendMessage (SSE stream)
 */
import type { Request, Response } from "express";
import { chatAgentService } from "../services/chat-agent.service.js";
import { chatRepository } from "../repositories/chat.repository.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { v4 as uuidv4 } from "uuid";

const GUEST_TOKEN_COOKIE = "guestToken";

export const chatController = {
  /**
   * POST /chat/sessions
   * Creates a new chat session. If authenticated, ties it to the user.
   * Otherwise generates (or reuses) a guestToken cookie.
   */
  createSession: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.id;
    let guestToken: string | undefined;

    if (!userId) {
      // Reuse existing guest token if present, otherwise mint a new one
      guestToken =
        (req.cookies?.[GUEST_TOKEN_COOKIE] as string | undefined) ?? uuidv4();
      res.cookie(GUEST_TOKEN_COOKIE, guestToken, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
    }

    const session = await chatRepository.createSession({ userId, guestToken });

    res.status(201).json({
      sessionId: session._id.toString(),
      title: session.title,
      createdAt: session.createdAt,
    });
  }),

  /**
   * GET /chat/sessions/:id/messages
   * Returns the full message history for a session.
   * Validates that the session belongs to the requesting user/guest.
   */
  getMessages: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const session = await chatRepository.getSession(id as string);

    if (!session) {
      throw new ApiError(404, "Chat session not found");
    }

    // Ownership check
    const userId = req.user?.id;
    const guestToken = req.cookies?.[GUEST_TOKEN_COOKIE] as string | undefined;
    const isOwner =
      (userId && session.userId?.toString() === userId) ||
      (guestToken && session.guestToken === guestToken);

    if (!isOwner) {
      throw new ApiError(403, "You do not have access to this session");
    }

    const messages = await chatRepository.getMessages(id as string);

    res.json({
      sessionId: id,
      messages: messages.map((m) => ({
        id: m._id.toString(),
        role: m.role,
        content: m.content,
        createdAt: m.createdAt,
      })),
    });
  }),

  /**
   * POST /chat/sessions/:id/messages
   * Sends a user message and streams the assistant response via SSE.
   *
   * SSE event types emitted:
   *   event: token       data: { text: "..." }
   *   event: suggestions data: { suggestions: ["...", "...", "..."] }
   *   event: done        data: {}
   */
  sendMessage: asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { message } = req.body as { message?: string };

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      throw new ApiError(400, "message is required and must be a non-empty string");
    }

    // Validate session exists and caller owns it
    const session = await chatRepository.getSession(id as string);
    if (!session) {
      throw new ApiError(404, "Chat session not found");
    }

    const userId = req.user?.id;
    const guestToken = req.cookies?.[GUEST_TOKEN_COOKIE] as string | undefined;
    const isOwner =
      (userId && session.userId?.toString() === userId) ||
      (guestToken && session.guestToken === guestToken);

    if (!isOwner) {
      throw new ApiError(403, "You do not have access to this session");
    }

    // ── Set SSE headers ────────────────────────────────────────────────────
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // disable nginx buffering if applicable
    res.flushHeaders();

    // Build the requestingUser shape for tool security checks
    const requestingUser = req.user
      ? { id: req.user.id, role: req.user.role }
      : null;

    // Hand off to the agent loop — it writes SSE events and calls res.end()
    await chatAgentService.runChatAgent(
      id as string,
      message.trim(),
      requestingUser,
      res
    );
  }),
};
