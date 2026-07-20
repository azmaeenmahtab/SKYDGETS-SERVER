/**
 * Gemini Service — the ONLY file that imports the Gemini SDK directly.
 *
 * Listing assistant methods:
 * 1. analyzeImages  — vision call to detect device/condition/defects
 * 2. classifyCategory — pick best-matching category from provided list
 * 3. generateListingCopy — produce title + description
 *
 * Chat assistant methods (added in Prompt 6):
 * 4. runChatTurn   — sends history + tool definitions, returns text OR tool calls
 * 5. streamFinalAnswer — streams final answer token-by-token once tools are done
 * 6. generateFollowUpSuggestions — tiny fast call for 2-3 follow-up question suggestions
 */
import { GoogleGenerativeAI, } from "@google/generative-ai";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
// ── Helper: parse JSON from Gemini response ────────────────────────────────
function parseJsonResponse(text) {
    // Strip markdown fences if the model included them despite instructions
    let cleaned = text.trim();
    if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
    }
    return JSON.parse(cleaned);
}
export const geminiService = {
    /**
     * Step 1 — Vision call: detect device, brand, model, condition, defects.
     * Retries once on JSON parse failure with an explicit follow-up.
     */
    async analyzeImages(imageUrls, notes) {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const prompt = `You are a gadget condition-assessment expert. Analyze the provided images of a used electronic device.

Return ONLY a valid JSON object (no markdown fences, no preamble, no extra text) with exactly these fields:
{
  "detectedDevice": "<general device type, e.g. 'Smartphone', 'Monitor Light', 'Hand Fan'>",
  "detectedBrand": "<brand name, or 'unknown' if not identifiable>",
  "detectedModel": "<model name/number, or 'unknown' if not identifiable>",
  "detectedConditionGrade": "<one of: new, like_new, good, fair, for_parts>",
  "detectedDefects": ["<list of visible defects, empty array if none>"]
}

${notes ? `Seller notes: "${notes}"` : "No seller notes provided."}

Guidelines:
- detectedConditionGrade MUST be exactly one of: new, like_new, good, fair, for_parts
- Be honest about condition — do not upgrade the grade
- detectedDefects should list specific visible issues (scratches, dents, screen damage, etc.)
- If the device looks pristine with no visible wear, use "new" or "like_new"
- Use seller notes as hints but trust the images more`;
        // Build image parts from URLs
        const imageParts = imageUrls.map((url) => ({
            inlineData: {
                mimeType: "image/jpeg",
                data: "", // Will use fileData instead
            },
        }));
        // Use URL-based approach: pass images via fileData
        const contentParts = [{ text: prompt }];
        for (const url of imageUrls) {
            contentParts.push({
                fileData: {
                    mimeType: "image/jpeg",
                    fileUri: url,
                },
            });
        }
        const result = await model.generateContent(contentParts);
        const responseText = result.response.text();
        // First parse attempt
        try {
            return parseJsonResponse(responseText);
        }
        catch {
            // Retry with explicit JSON instruction
            const retryResult = await model.generateContent([
                {
                    text: `Your last response was not valid JSON. Please return ONLY the JSON object with these exact fields: detectedDevice, detectedBrand, detectedModel, detectedConditionGrade (must be one of: new, like_new, good, fair, for_parts), detectedDefects (string array). No markdown fences, no preamble, no explanation — just the JSON object.

Your previous response was:
${responseText}`,
                },
            ]);
            const retryText = retryResult.response.text();
            try {
                return parseJsonResponse(retryText);
            }
            catch {
                throw new ApiError(502, `Gemini vision call failed to return valid JSON after retry. Raw response: ${retryText.substring(0, 200)}`);
            }
        }
    },
    /**
     * Step 2 — Category classification: pick the best-matching category
     * from the provided list and fill in attribute values.
     */
    async classifyCategory(detectedInfo, leafCategories) {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const categoryList = leafCategories.map((c) => ({
            slug: c.slug,
            name: c.name,
            attributes: c.attributeSchema.map((a) => ({
                key: a.key,
                label: a.label,
                type: a.type,
                options: a.options,
                unit: a.unit,
            })),
        }));
        const prompt = `You are an e-commerce product categorization expert.

Given this detected device information:
- Device: ${detectedInfo.detectedDevice}
- Brand: ${detectedInfo.detectedBrand}
- Model: ${detectedInfo.detectedModel}
- Condition: ${detectedInfo.detectedConditionGrade}

And this list of available categories (with their attribute schemas):
${JSON.stringify(categoryList, null, 2)}

Pick the SINGLE best-matching category slug from the list above ONLY. Do NOT invent a category that isn't in the list.

Also fill in as many of the chosen category's attribute fields as you can reasonably infer from the device information. Leave fields you're unsure about absent (do not guess wildly).

Return ONLY a valid JSON object (no markdown fences, no preamble):
{
  "categorySlug": "<exact slug from the list>",
  "suggestedAttributes": {
    "<attribute_key>": "<value>",
    ...
  }
}`;
        const result = await model.generateContent([{ text: prompt }]);
        const responseText = result.response.text();
        try {
            return parseJsonResponse(responseText);
        }
        catch {
            // Retry once
            const retryResult = await model.generateContent([
                {
                    text: `Your last response was not valid JSON. Return ONLY the JSON object with categorySlug (string) and suggestedAttributes (object). No markdown, no preamble.

Previous response: ${responseText}`,
                },
            ]);
            try {
                return parseJsonResponse(retryResult.response.text());
            }
            catch {
                throw new ApiError(502, "Gemini classification call failed to return valid JSON after retry");
            }
        }
    },
    /**
     * Step 3 — Generate listing copy: title + description.
     */
    async generateListingCopy(detectedInfo, categoryInfo) {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const conditionLabels = {
            new: "New",
            like_new: "Like New",
            good: "Good",
            fair: "Fair",
            for_parts: "For Parts",
        };
        const prompt = `You are an e-commerce copywriter for a secondhand gadget store.

Write a product listing for:
- Device: ${detectedInfo.detectedDevice}
- Brand: ${detectedInfo.detectedBrand}
- Model: ${detectedInfo.detectedModel}
- Condition: ${conditionLabels[detectedInfo.detectedConditionGrade] || detectedInfo.detectedConditionGrade}
- Category: ${categoryInfo.name}
- Visible defects: ${detectedInfo.detectedDefects.length > 0 ? detectedInfo.detectedDefects.join(", ") : "None visible"}

Return ONLY a valid JSON object (no markdown fences, no preamble):
{
  "suggestedTitle": "<concise title that includes brand, model, and condition — max 120 chars>",
  "suggestedDescription": "<2-4 sentences. Be honest about any visible defects. Do NOT oversell the condition. Mention key specs if known.>"
}

Guidelines:
- Title format example: "Apple iPhone 12 64GB — Good Condition"
- Description must honestly mention defects if any exist
- Do not use excessive marketing language or superlatives
- Keep it factual and helpful for buyers`;
        const result = await model.generateContent([{ text: prompt }]);
        const responseText = result.response.text();
        try {
            return parseJsonResponse(responseText);
        }
        catch {
            const retryResult = await model.generateContent([
                {
                    text: `Your last response was not valid JSON. Return ONLY the JSON object with suggestedTitle (string) and suggestedDescription (string). No markdown, no preamble.

Previous response: ${responseText}`,
                },
            ]);
            try {
                return parseJsonResponse(retryResult.response.text());
            }
            catch {
                throw new ApiError(502, "Gemini copy generation failed to return valid JSON after retry");
            }
        }
    },
    // ────────────────────────────────────────────────────────────────────────────
    // Chat Assistant Methods (Prompt 6)
    // ────────────────────────────────────────────────────────────────────────────
    /**
     * Run one chat turn. Sends history + the new user message to Gemini with
     * tool definitions. Returns either:
     *   { finalText: string } — model produced a final answer (no more tool calls)
     *   { toolCalls: FunctionCall[] } — model wants to invoke tools
     */
    async runChatTurn(history, userMessage, tools) {
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            tools,
            systemInstruction: {
                role: "system",
                parts: [
                    {
                        text: `You are Skybot, an AI shopping assistant for SKYDGETS — a curated secondhand gadget store based in Bangladesh.
You help customers find products, check order status, and make recommendations.
Always be concise, friendly, and helpful. When searching for products, always use the provided tools — do not make up product data.
Prices are in Bangladeshi Taka (BDT / ৳). If the user mentions a price like "15000 taka" or "৳15000", treat it as 15000 (no unit conversion needed).`,
                    },
                ],
            },
        });
        const chat = model.startChat({ history });
        const result = await retryWithDelay(() => chat.sendMessage(userMessage));
        const response = result.response;
        // Check for function calls first
        const candidate = response.candidates?.[0];
        const parts = candidate?.content?.parts ?? [];
        const toolCalls = parts
            .filter((p) => p.functionCall != null)
            .map((p) => p.functionCall);
        if (toolCalls.length > 0) {
            return { finalText: null, toolCalls };
        }
        return { finalText: response.text(), toolCalls: [] };
    },
    /**
     * Stream the final answer token-by-token once no more tool calls are pending.
     * `history` should include all prior turns + tool results.
     * Yields text chunks as they arrive from the SDK.
     */
    async *streamFinalAnswer(history) {
        const model = genAI.getGenerativeModel({
            model: "gemini-flash-latest",
            systemInstruction: {
                role: "system",
                parts: [
                    {
                        text: `You are Skybot, an AI shopping assistant for SKYDGETS — a curated secondhand gadget store in Bangladesh.
Synthesize the tool results you were given and provide a clear, helpful final answer.
Do not mention tool names or internal details. Respond in a natural, conversational tone.
Prices are in Bangladeshi Taka (BDT / ৳).`,
                    },
                ],
            },
        });
        const result = await retryWithDelay(() => model.generateContentStream({
            contents: history,
        }));
        for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text)
                yield text;
        }
    },
    /**
     * Tiny fast call: given the conversation so far and the final assistant answer,
     * return 2-3 short suggested follow-up questions as a string array.
     * No reasoning needed — this is pure pattern completion.
     */
    async generateFollowUpSuggestions(history, finalAnswer) {
        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
        const prompt = `Based on this conversation and the assistant's last reply, suggest 2-3 short follow-up questions the user might ask next. Return ONLY a JSON array of strings — no preamble, no markdown fences.

Assistant's last reply:
${finalAnswer.substring(0, 600)}

Return format: ["question 1", "question 2", "question 3"]`;
        const result = await retryWithDelay(() => model.generateContent([{ text: prompt }]));
        const text = result.response.text().trim();
        try {
            const cleaned = text.startsWith("```")
                ? text.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "")
                : text;
            const arr = JSON.parse(cleaned);
            if (Array.isArray(arr)) {
                return arr.filter((s) => typeof s === "string").slice(0, 3);
            }
            return [];
        }
        catch {
            return [];
        }
    },
};
// ── Helper: retry transient Gemini API errors (e.g. 503 / 429) ───────────────
async function retryWithDelay(fn, retries = 3, delayMs = 1000) {
    try {
        return await fn();
    }
    catch (err) {
        const status = err?.status ?? err?.statusCode;
        const msg = err?.message || "";
        const isTransient = status === 503 ||
            status === 429 ||
            msg.includes("503") ||
            msg.includes("429") ||
            msg.includes("Service Unavailable") ||
            msg.includes("Too Many Requests");
        if (retries > 0 && isTransient) {
            console.warn(`[GeminiService] Transient error caught (${status || "503/429"}). Retrying in ${delayMs}ms... (Remaining retries: ${retries})`);
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            return retryWithDelay(fn, retries - 1, delayMs * 2);
        }
        throw err;
    }
}
//# sourceMappingURL=gemini.service.js.map