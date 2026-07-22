/**
 * Chat Agent Service — the agentic loop for the SKYDGETS AI Chat Assistant.
 *
 * Key responsibilities:
 * 1. Define the three tools (search_products, check_order_status, recommend_products)
 * 2. executeToolCall — dispatcher that routes tool calls to real services
 * 3. runChatAgent   — the loop: fetch history → runChatTurn → execute tools → stream final answer
 *
 * Layer rule: this service NEVER touches repositories directly.
 * It dispatches only to product.service and order.service.
 */
import type { Content, Tool, FunctionCall } from "@google/generative-ai";
import { geminiService } from "./gemini.service.js";
import { chatRepository } from "../repositories/chat.repository.js";
import { categoryRepository } from "../repositories/category.repository.js";
import { productService } from "./product.service.js";
import { orderService } from "./order.service.js";
import type { Response } from "express";

// ── Tool Definitions ──────────────────────────────────────────────────────────
// These are passed verbatim to Gemini so it can decide which to call.

const CHAT_TOOLS: Tool[] = [
  {
    functionDeclarations: [
      {
        name: "search_products",
        description:
          "Search the SKYDGETS product catalog by keyword, category, price range, or condition. Use this whenever the user asks to find, show, or browse products.",
        parameters: {
          type: "OBJECT" as any,
          properties: {
            keyword: {
              type: "STRING" as any,
              description: "Free-text search keyword (brand, model, device type, etc.)",
            },
            categorySlug: {
              type: "STRING" as any,
              description: "Category slug to filter by (e.g. 'smartphones', 'monitors')",
            },
            minPrice: {
              type: "NUMBER" as any,
              description: "Minimum price in BDT",
            },
            maxPrice: {
              type: "NUMBER" as any,
              description: "Maximum price in BDT",
            },
            condition: {
              type: "STRING" as any,
              description: "Product condition: new, like_new, good, fair, or for_parts",
            },
          },
          required: [],
        },
      },
      {
        name: "check_order_status",
        description:
          "Look up an order's current status and history by order number. Only call this if the user explicitly provides an order number AND is authenticated. Do NOT call this for unauthenticated users.",
        parameters: {
          type: "OBJECT" as any,
          properties: {
            orderNumber: {
              type: "STRING" as any,
              description: "The order number, e.g. ORD-20260720-1234",
            },
          },
          required: ["orderNumber"],
        },
      },
      {
        name: "recommend_products",
        description:
          "Recommend gadgets to the user given their stated budget and/or use case (e.g. 'gaming', 'work', 'gift', 'study'). Returns top-rated products matching the criteria.",
        parameters: {
          type: "OBJECT" as any,
          properties: {
            budget: {
              type: "NUMBER" as any,
              description: "Maximum budget in BDT",
            },
            useCase: {
              type: "STRING" as any,
              description: "Intended use case, e.g. gaming, work, study, gift",
            },
            categorySlug: {
              type: "STRING" as any,
              description: "Optional: limit recommendations to a specific category",
            },
          },
          required: [],
        },
      },
    ],
  },
];

// ── Tool Result Shape ─────────────────────────────────────────────────────────

export interface RequestingUser {
  id: string;
  role: "customer" | "admin";
}

// ── executeToolCall — dispatcher ──────────────────────────────────────────────

async function executeToolCall(
  name: string,
  args: Record<string, unknown>,
  requestingUser: RequestingUser | null
): Promise<unknown> {
  console.log(`[ChatAgent] Tool call: ${name}`, args);

  if (name === "search_products") {
    // Resolve categorySlug → categoryPath if provided
    let categoryPath: string | undefined;
    if (args.categorySlug) {
      const category = await categoryRepository.findBySlug(args.categorySlug as string);
      categoryPath = category?.path;
    }

    const result = await productService.listProducts({
      search: args.keyword as string | undefined,
      categoryPath,
      minPrice: args.minPrice as number | undefined,
      maxPrice: args.maxPrice as number | undefined,
      condition: args.condition as string | undefined,
      status: "published",
      limit: 6,
    });

    // Return a concise summary the model can read — not the full MongoDB docs
    return {
      totalFound: result.total,
      products: result.items.map((p) => ({
        title: p.title,
        price: p.price,
        condition: p.condition,
        ratingAvg: p.ratingAvg,
        slug: p.slug,
        brand: p.brand,
        shortDescription: p.shortDescription,
      })),
    };
  }

  if (name === "check_order_status") {
    // Security gate: must be authenticated
    if (!requestingUser) {
      return {
        error:
          "I can only check orders for your own account — please log in first and then ask again.",
      };
    }

    const orderNumber = args.orderNumber as string;

    try {
      // getOrderByNumber enforces ownership: throws 403 if the order isn't theirs
      const order = await orderService.getOrderByNumber(
        orderNumber,
        requestingUser.id,
        requestingUser.role
      );

      return {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        total: order.total,
        itemCount: order.items.length,
        statusHistory: order.statusHistory.slice(-3).map((e) => ({
          status: e.status,
          changedAt: e.changedAt,
          note: e.note,
        })),
      };
    } catch (err: any) {
      if (err?.statusCode === 403) {
        return {
          error:
            "I can only look up orders that belong to your account. That order number doesn't match your account.",
        };
      }
      if (err?.statusCode === 404) {
        return { error: `No order found with number "${orderNumber}".` };
      }
      throw err;
    }
  }

  if (name === "recommend_products") {
    // Resolve categorySlug → categoryPath if provided
    let categoryPath: string | undefined;
    if (args.categorySlug) {
      const category = await categoryRepository.findBySlug(args.categorySlug as string);
      categoryPath = category?.path;
    }

    const result = await productService.listProducts({
      categoryPath,
      maxPrice: args.budget as number | undefined,
      status: "published",
      sort: "newest", // best proxy for recency; use rating once sort supports it
      limit: 5,
    });

    return {
      totalFound: result.total,
      recommendations: result.items.map((p) => ({
        title: p.title,
        price: p.price,
        condition: p.condition,
        ratingAvg: p.ratingAvg,
        slug: p.slug,
        brand: p.brand,
        shortDescription: p.shortDescription,
      })),
    };
  }

  return { error: `Unknown tool: ${name}` };
}

// ── Helper: convert DB message rows → Gemini Content[] format ─────────────────

function dbMessagesToContent(
  messages: Array<{ role: string; content: string }>
): Content[] {
  return messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
}

// ── SSE helpers ───────────────────────────────────────────────────────────────

function writeSSEEvent(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

// ── runChatAgent — the main agentic loop ──────────────────────────────────────

export const chatAgentService = {
  /**
   * Main entry point called by the controller.
   * Runs the full agentic loop and streams the response via SSE.
   *
   * @param sessionId - DB session id
   * @param userMessage - the user's latest message text
   * @param requestingUser - null if guest
   * @param res - Express response for SSE streaming
   */
  async runChatAgent(
    sessionId: string,
    userMessage: string,
    requestingUser: RequestingUser | null,
    res: Response
  ): Promise<void> {
    try {
      // 1. Fetch existing message history from DB
      const dbMessages = await chatRepository.getMessages(sessionId);
      const geminiHistory: Content[] = dbMessagesToContent(dbMessages);

      // 2. Build ONE running `contents` array — prior history + the new user
      // turn. This single array is what gets sent to Gemini on every turn via
      // the stateless generateContent call in gemini.service.ts, and grows by
      // exactly two entries (model tool-call turn, user function-response turn)
      // each time the loop below executes a round of tools. There's no separate
      // "history" vs. "message" concept anymore — that split is what caused
      // both the role error and the empty-string re-call issue.
      let contents: Content[] = [
        ...geminiHistory,
        { role: "user", parts: [{ text: userMessage }] },
      ];

      // 3. First turn
      let turnResult = await geminiService.runChatTurn(contents, CHAT_TOOLS);

      // 4. While the model wants to call tools, execute them and feed results back
      let loopCount = 0;
      while (turnResult.toolCalls.length > 0 && loopCount < 5) {
        loopCount++;

        // Execute all requested tool calls in parallel
        const toolResults = await Promise.all(
          turnResult.toolCalls.map(async (call: FunctionCall) => {
            const result = await executeToolCall(
              call.name,
              (call.args as Record<string, unknown>) ?? {},
              requestingUser
            );
            return { call, result };
          })
        );

        // Build function response parts for Gemini
        const functionResponseParts = toolResults.map(({ call, result }) => ({
          functionResponse: {
            name: call.name,
            response: { output: result },
          },
        }));

        // Append the model's tool-call turn and the function-response turn to
        // the running contents array. role: "user" is correct here per the
        // live Gemini API (role: "function" is rejected) — the earlier SDK
        // validation error was caused by going through ChatSession/startChat,
        // which we no longer use, so this is now safe.
        // Use the model's ORIGINAL response parts verbatim — do not
        // reconstruct a new { functionCall: { name, args } } object. Gemini's
        // thinking models attach a `thoughtSignature` to functionCall parts
        // that must be echoed back byte-for-byte in the next turn, or the API
        // rejects the request with a 400 ("missing thought_signature"). Since
        // `rawModelParts` already IS the exact parts array the model
        // returned, this preserves that field automatically without us
        // needing to know its shape.
        const modelToolCallContent: Content = {
          role: "model",
          parts: turnResult.rawModelParts,
        };
        const functionResponseContent: Content = {
          role: "user",
          parts: functionResponseParts,
        };

        contents = [...contents, modelToolCallContent, functionResponseContent];

        // Feed the updated contents array back for the next turn — no more
        // empty-string message, since generateContent takes the full array.
        turnResult = await geminiService.runChatTurn(contents, CHAT_TOOLS);

        if (!turnResult.finalText && turnResult.toolCalls.length === 0) break;
      }

      // 5. We now have the final text — stream it token by token
      let finalText = "";

      // Safety case: the loop above can exit via the loopCount cap while
      // `turnResult` still has PENDING, unexecuted tool calls (e.g. the model
      // kept wanting to search again and we hit the 5-round limit before it
      // settled). In that case `contents` does NOT include this last request,
      // and blindly calling streamFinalAnswer on stale/incomplete contents
      // risks producing nothing at all. Handle this explicitly with an honest
      // message instead of silently falling through.
      if (turnResult.toolCalls.length > 0) {
        finalText =
          "I wasn't able to settle on an answer for that after a few tries — could you try rephrasing your question, or asking something more specific (like a category or price range)?";
        for (const char of finalText) {
          writeSSEEvent(res, "token", { text: char });
        }
      } else if (turnResult.finalText) {
        // Model gave us the final text directly
        for (const char of turnResult.finalText) {
          finalText += char;
          writeSSEEvent(res, "token", { text: char });
        }
      } else {
        // Use streamFinalAnswer to stream from the final contents state (which includes tool interactions)
        for await (const chunk of geminiService.streamFinalAnswer(contents)) {
          finalText += chunk;
          writeSSEEvent(res, "token", { text: chunk });
        }
      }

      // Final safety net: if every branch above still somehow produced an
      // empty string (e.g. streamFinalAnswer's stream yielded zero chunks),
      // never let a truly blank message reach the user — write a fallback
      // token so the chat bubble is never silently empty.
      if (!finalText) {
        finalText =
          "Sorry, I didn't get a response that time. Could you try asking again?";
        writeSSEEvent(res, "token", { text: finalText });
      }

      // 6. Save user message and assistant response to DB
      await chatRepository.saveMessage(sessionId, {
        role: "user",
        content: userMessage,
      });
      await chatRepository.saveMessage(sessionId, {
        role: "assistant",
        content: finalText,
      });

      // Update session title from the first user message if not yet set
      await chatRepository.updateSessionTitleIfEmpty(sessionId, userMessage);

      // 7. Generate follow-up suggestions (non-blocking best-effort)
      try {
        const suggestions = await geminiService.generateFollowUpSuggestions(
          geminiHistory,
          finalText
        );
        writeSSEEvent(res, "suggestions", { suggestions });
      } catch {
        // Suggestions are best-effort — don't fail the whole response
        writeSSEEvent(res, "suggestions", { suggestions: [] });
      }

      // 7. Done
      writeSSEEvent(res, "done", {});
      res.end();
    } catch (err: any) {
      console.error("[ChatAgent] Error in agent loop:", err);
      // If headers are already sent, write an error event and end the response cleanly
      if (res.headersSent) {
        try {
          writeSSEEvent(res, "error", {
            message: err?.message || "An internal error occurred.",
          });
          res.end();
        } catch {
          // Ignore secondary write errors
        }
      } else {
        // If headers weren't sent, throw to standard Express error middleware
        throw err;
      }
    }
  },
};