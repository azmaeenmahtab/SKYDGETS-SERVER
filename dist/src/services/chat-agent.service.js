import { geminiService } from "./gemini.service.js";
import { chatRepository } from "../repositories/chat.repository.js";
import { categoryRepository } from "../repositories/category.repository.js";
import { productService } from "./product.service.js";
import { orderService } from "./order.service.js";
// ── Tool Definitions ──────────────────────────────────────────────────────────
// These are passed verbatim to Gemini so it can decide which to call.
const CHAT_TOOLS = [
    {
        functionDeclarations: [
            {
                name: "search_products",
                description: "Search the SKYDGETS product catalog by keyword, category, price range, or condition. Use this whenever the user asks to find, show, or browse products.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        keyword: {
                            type: "STRING",
                            description: "Free-text search keyword (brand, model, device type, etc.)",
                        },
                        categorySlug: {
                            type: "STRING",
                            description: "Category slug to filter by (e.g. 'smartphones', 'monitors')",
                        },
                        minPrice: {
                            type: "NUMBER",
                            description: "Minimum price in BDT",
                        },
                        maxPrice: {
                            type: "NUMBER",
                            description: "Maximum price in BDT",
                        },
                        condition: {
                            type: "STRING",
                            description: "Product condition: new, like_new, good, fair, or for_parts",
                        },
                    },
                    required: [],
                },
            },
            {
                name: "check_order_status",
                description: "Look up an order's current status and history by order number. Only call this if the user explicitly provides an order number AND is authenticated. Do NOT call this for unauthenticated users.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        orderNumber: {
                            type: "STRING",
                            description: "The order number, e.g. ORD-20260720-1234",
                        },
                    },
                    required: ["orderNumber"],
                },
            },
            {
                name: "recommend_products",
                description: "Recommend gadgets to the user given their stated budget and/or use case (e.g. 'gaming', 'work', 'gift', 'study'). Returns top-rated products matching the criteria.",
                parameters: {
                    type: "OBJECT",
                    properties: {
                        budget: {
                            type: "NUMBER",
                            description: "Maximum budget in BDT",
                        },
                        useCase: {
                            type: "STRING",
                            description: "Intended use case, e.g. gaming, work, study, gift",
                        },
                        categorySlug: {
                            type: "STRING",
                            description: "Optional: limit recommendations to a specific category",
                        },
                    },
                    required: [],
                },
            },
        ],
    },
];
// ── executeToolCall — dispatcher ──────────────────────────────────────────────
async function executeToolCall(name, args, requestingUser) {
    console.log(`[ChatAgent] Tool call: ${name}`, args);
    if (name === "search_products") {
        // Resolve categorySlug → categoryPath if provided
        let categoryPath;
        if (args.categorySlug) {
            const category = await categoryRepository.findBySlug(args.categorySlug);
            categoryPath = category?.path;
        }
        const result = await productService.listProducts({
            search: args.keyword,
            categoryPath,
            minPrice: args.minPrice,
            maxPrice: args.maxPrice,
            condition: args.condition,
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
                error: "I can only check orders for your own account — please log in first and then ask again.",
            };
        }
        const orderNumber = args.orderNumber;
        try {
            // getOrderByNumber enforces ownership: throws 403 if the order isn't theirs
            const order = await orderService.getOrderByNumber(orderNumber, requestingUser.id, requestingUser.role);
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
        }
        catch (err) {
            if (err?.statusCode === 403) {
                return {
                    error: "I can only look up orders that belong to your account. That order number doesn't match your account.",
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
        let categoryPath;
        if (args.categorySlug) {
            const category = await categoryRepository.findBySlug(args.categorySlug);
            categoryPath = category?.path;
        }
        const result = await productService.listProducts({
            categoryPath,
            maxPrice: args.budget,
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
function dbMessagesToContent(messages) {
    return messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
    }));
}
// ── SSE helpers ───────────────────────────────────────────────────────────────
function writeSSEEvent(res, event, data) {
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
    async runChatAgent(sessionId, userMessage, requestingUser, res) {
        try {
            // 1. Fetch existing message history from DB
            const dbMessages = await chatRepository.getMessages(sessionId);
            const geminiHistory = dbMessagesToContent(dbMessages);
            // 2. Start activeHistory with the user message appended (for final streaming context)
            let activeHistory = [
                ...geminiHistory,
                { role: "user", parts: [{ text: userMessage }] },
            ];
            // 3. First turn: send history + new user message
            let turnResult = await geminiService.runChatTurn(geminiHistory, userMessage, CHAT_TOOLS);
            // 4. While the model wants to call tools, execute them and feed results back
            let loopCount = 0;
            while (turnResult.toolCalls.length > 0 && loopCount < 5) {
                loopCount++;
                // Execute all requested tool calls in parallel
                const toolResults = await Promise.all(turnResult.toolCalls.map(async (call) => {
                    const result = await executeToolCall(call.name, call.args ?? {}, requestingUser);
                    return { call, result };
                }));
                // Build function response parts for Gemini
                const functionResponseParts = toolResults.map(({ call, result }) => ({
                    functionResponse: {
                        name: call.name,
                        response: { output: result },
                    },
                }));
                // Append model's tool calls (model role) and our function responses (function role) to active history
                activeHistory = [
                    ...activeHistory,
                    {
                        role: "model",
                        parts: turnResult.toolCalls.map((c) => ({
                            functionCall: { name: c.name, args: c.args },
                        })),
                    },
                    {
                        role: "function",
                        parts: functionResponseParts,
                    },
                ];
                // Feed results back to the model for the next turn.
                // We pass the full activeHistory and an empty userMessage string since the entire conversation history is in activeHistory.
                turnResult = await geminiService.runChatTurn(activeHistory, "", CHAT_TOOLS);
                // If the model returned empty finalText after an empty message, break out
                if (!turnResult.finalText && turnResult.toolCalls.length === 0)
                    break;
            }
            // 5. We now have the final text — stream it token by token
            let finalText = "";
            if (turnResult.finalText) {
                // Model gave us the final text directly
                for (const char of turnResult.finalText) {
                    finalText += char;
                    writeSSEEvent(res, "token", { text: char });
                }
            }
            else {
                // Use streamFinalAnswer to stream from the final activeHistory state (which includes tool interactions)
                for await (const chunk of geminiService.streamFinalAnswer(activeHistory)) {
                    finalText += chunk;
                    writeSSEEvent(res, "token", { text: chunk });
                }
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
                const suggestions = await geminiService.generateFollowUpSuggestions(geminiHistory, finalText);
                writeSSEEvent(res, "suggestions", { suggestions });
            }
            catch {
                // Suggestions are best-effort — don't fail the whole response
                writeSSEEvent(res, "suggestions", { suggestions: [] });
            }
            // 7. Done
            writeSSEEvent(res, "done", {});
            res.end();
        }
        catch (err) {
            console.error("[ChatAgent] Error in agent loop:", err);
            // If headers are already sent, write an error event and end the response cleanly
            if (res.headersSent) {
                try {
                    writeSSEEvent(res, "error", {
                        message: err?.message || "An internal error occurred.",
                    });
                    res.end();
                }
                catch {
                    // Ignore secondary write errors
                }
            }
            else {
                // If headers weren't sent, throw to standard Express error middleware
                throw err;
            }
        }
    },
};
//# sourceMappingURL=chat-agent.service.js.map