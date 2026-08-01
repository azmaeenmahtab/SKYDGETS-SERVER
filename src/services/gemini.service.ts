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
import {
  GoogleGenerativeAI,
  type Content,
  type Tool,
  type FunctionCall,
  type Part,
} from "@google/generative-ai";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

// ── Vision result shape ────────────────────────────────────────────────────
export interface VisionResult {
  detectedDevice: string;
  detectedBrand: string;
  detectedModel: string;
  detectedConditionGrade:
    | "new"
    | "like_new"
    | "good"
    | "fair"
    | "for_parts";
  detectedDefects: string[];
}

// ── Classification result shape ────────────────────────────────────────────
export interface ClassificationResult {
  categorySlug: string;
  suggestedAttributes: Record<string, string | number | boolean>;
}

// ── Copy result shape ──────────────────────────────────────────────────────
export interface CopyResult {
  suggestedTitle: string;
  suggestedDescription: string;
}

// ── Helper: parse JSON from Gemini response ────────────────────────────────
function parseJsonResponse<T>(text: string): T {
  // Strip markdown fences if the model included them despite instructions
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
  }
  return JSON.parse(cleaned) as T;
}

export const geminiService = {
  /**
   * Step 1 — Vision call: detect device, brand, model, condition, defects.
   * Retries once on JSON parse failure with an explicit follow-up.
   */
  async analyzeImages(
    imageUrls: string[],
    notes?: string
  ): Promise<VisionResult> {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const prompt = `You are a product quality inspector for an imported gadgets store. Analyze the provided images of an electronic device to verify its identity and confirm it is in good, sellable condition.

Return ONLY a valid JSON object (no markdown fences, no preamble, no extra text) with exactly these fields:
{
  "detectedDevice": "<general device type, e.g. 'Smartphone', 'Monitor Light', 'Hand Fan'>",
  "detectedBrand": "<brand name, or 'unknown' if not identifiable>",
  "detectedModel": "<model name/number, or 'unknown' if not identifiable>",
  "detectedConditionGrade": "<one of: new, like_new, good, fair, for_parts>",
  "detectedDefects": ["<list any visible damage or defects; use empty array if none found>"]
}

${notes ? `Seller notes: "${notes}"` : "No seller notes provided."}

Guidelines:
- detectedConditionGrade MUST be exactly one of: new, like_new, good, fair, for_parts
- For imported new stock, expect "new" in most cases unless there is clear visible damage
- Treat this as a quality confirmation step: the goal is to confirm the item shows no visible damage or defects
- detectedDefects should only list real, observable issues — use an empty array if the item looks undamaged
- If the device appears pristine and unused, use "new"
- Use seller notes as hints but trust the images more`;

    // Build image parts from URLs
    const imageParts = imageUrls.map((url) => ({
      inlineData: {
        mimeType: "image/jpeg" as const,
        data: "", // Will use fileData instead
      },
    }));

    // Use URL-based approach: pass images via fileData
    const contentParts: any[] = [{ text: prompt }];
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
      return parseJsonResponse<VisionResult>(responseText);
    } catch {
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
        return parseJsonResponse<VisionResult>(retryText);
      } catch {
        throw new ApiError(
          502,
          `Gemini vision call failed to return valid JSON after retry. Raw response: ${retryText.substring(0, 200)}`
        );
      }
    }
  },

  /**
   * Step 2 — Category classification: pick the best-matching category
   * from the provided list and fill in attribute values.
   */
  async classifyCategory(
    detectedInfo: VisionResult,
    leafCategories: Array<{
      slug: string;
      name: string;
      attributeSchema: Array<{
        key: string;
        label: string;
        type: string;
        options?: string[];
        unit?: string;
        required: boolean;
      }>;
    }>
  ): Promise<ClassificationResult> {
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
      return parseJsonResponse<ClassificationResult>(responseText);
    } catch {
      // Retry once
      const retryResult = await model.generateContent([
        {
          text: `Your last response was not valid JSON. Return ONLY the JSON object with categorySlug (string) and suggestedAttributes (object). No markdown, no preamble.

Previous response: ${responseText}`,
        },
      ]);
      try {
        return parseJsonResponse<ClassificationResult>(
          retryResult.response.text()
        );
      } catch {
        throw new ApiError(
          502,
          "Gemini classification call failed to return valid JSON after retry"
        );
      }
    }
  },

  /**
   * Step 3 — Generate listing copy: title + description.
   */
  async generateListingCopy(
    detectedInfo: VisionResult,
    categoryInfo: { name: string; slug: string }
  ): Promise<CopyResult> {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    const conditionLabels: Record<string, string> = {
      new: "New",
      like_new: "Like New",
      good: "Good",
      fair: "Fair",
      for_parts: "For Parts",
    };

    const prompt = `You are an e-commerce copywriter for a store that sells genuine, quality-checked gadgets imported from abroad.

Write a product listing for:
- Device: ${detectedInfo.detectedDevice}
- Brand: ${detectedInfo.detectedBrand}
- Model: ${detectedInfo.detectedModel}
- Condition: ${conditionLabels[detectedInfo.detectedConditionGrade] || detectedInfo.detectedConditionGrade}
- Category: ${categoryInfo.name}
- Quality check notes: ${detectedInfo.detectedDefects.length > 0 ? detectedInfo.detectedDefects.join(", ") : "No visible defects — item passed quality check"}

Return ONLY a valid JSON object (no markdown fences, no preamble):
{
  "suggestedTitle": "<concise title that includes brand and model — max 120 chars>",
  "suggestedDescription": "<2-4 sentences focused on key specs, features, and authenticity. Mention if quality check confirmed no defects. Only mention defects if they actually exist.>"
}

Guidelines:
- Title format example: "Apple iPhone 12 64GB — Genuine Import"
- Lead with specs and features — storage, display, chipset, key capabilities
- The description should read like a straightforward product listing, not a condition report
- Only mention defects if detectedDefects is non-empty; otherwise confirm the quality check was clean
- Do not use excessive marketing language or superlatives
- Keep it factual, accurate, and helpful for buyers`;

    const result = await model.generateContent([{ text: prompt }]);
    const responseText = result.response.text();

    try {
      return parseJsonResponse<CopyResult>(responseText);
    } catch {
      const retryResult = await model.generateContent([
        {
          text: `Your last response was not valid JSON. Return ONLY the JSON object with suggestedTitle (string) and suggestedDescription (string). No markdown, no preamble.

Previous response: ${responseText}`,
        },
      ]);
      try {
        return parseJsonResponse<CopyResult>(retryResult.response.text());
      } catch {
        throw new ApiError(
          502,
          "Gemini copy generation failed to return valid JSON after retry"
        );
      }
    }
  },

  // ────────────────────────────────────────────────────────────────────────────
  // Chat Assistant Methods (Prompt 6)
  // ────────────────────────────────────────────────────────────────────────────

  /**
   * Run one chat turn. Takes the FULL conversation as a `contents` array
   * (all prior turns + the new user message, or + tool call/response turns
   * on subsequent loop iterations) and sends it to Gemini with tool definitions.
   *
   * IMPORTANT: this uses the stateless `model.generateContent()` method, NOT
   * `model.startChat()`/`ChatSession`. ChatSession runs its own client-side
   * `validateChatHistory` check that rejects `functionResponse` parts in
   * history even when the role is exactly what the live API expects — this
   * is a client-library restriction, not a real API restriction. Using
   * `generateContent` directly with a manually-built `contents` array avoids
   * that check entirely and gives us full, predictable control over the
   * conversation shape across tool-calling loop iterations.
   *
   * Returns either:
   *   { finalText: string } — model produced a final answer (no more tool calls)
   *   { toolCalls: FunctionCall[] } — model wants to invoke tools
   */
  async runChatTurn(
    contents: Content[],
    tools: Tool[]
  ): Promise<{
    finalText: string | null;
    toolCalls: FunctionCall[];
    rawModelParts: Part[];
  }> {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      tools,
      systemInstruction: {
        role: "system",
        parts: [
          {
            text: `You are Skybot, an AI shopping assistant for SKYDGETS — a store for genuine, quality-checked gadgets imported from abroad, based in Bangladesh.
You help customers find products, check order status, and make recommendations.
Always be concise, friendly, and helpful. When searching for products, always use the provided tools — do not make up product data.
Prices are in Bangladeshi Taka (BDT / ৳). If the user mentions a price like "15000 taka" or "৳15000", treat it as 15000 (no unit conversion needed).

IMPORTANT: If a tool call returns results — even a small number, or zero — use that outcome to answer immediately. Do NOT call the same or a similar tool again with slightly different parameters hoping for a better result. If a search comes back empty, tell the user honestly that nothing matched and suggest they broaden their own criteria — do not silently retry multiple variations yourself. You get very limited tool calls per conversation turn, so make each one count.`,
          },
        ],
      },
    });

    const result = await retryWithDelay(() => model.generateContent({ contents }));
    const response = result.response;

    // Check for function calls first
    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts ?? [];

    const toolCalls: FunctionCall[] = parts
      .filter((p) => p.functionCall != null)
      .map((p) => p.functionCall as FunctionCall);

    if (toolCalls.length > 0) {
      // Return the RAW parts array as-is (not reconstructed) — this is what
      // preserves `thoughtSignature`. Gemini 3-class "thinking" models attach
      // an encrypted thoughtSignature to functionCall parts, and it MUST be
      // echoed back exactly as received in the next turn's history, or the
      // API rejects the request with a 400. Reconstructing a new
      // { functionCall: { name, args } } object (as this used to do) silently
      // drops that field.
      return { finalText: null, toolCalls, rawModelParts: parts };
    }

    return { finalText: response.text(), toolCalls: [], rawModelParts: parts };
  },

  /**
   * Stream the final answer token-by-token once no more tool calls are pending.
   * `history` should include all prior turns + tool results.
   * Yields text chunks as they arrive from the SDK.
   */
  async *streamFinalAnswer(
    history: Content[]
  ): AsyncGenerator<string> {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      systemInstruction: {
        role: "system",
        parts: [
          {
            text: `You are Skybot, an AI shopping assistant for SKYDGETS — a store for genuine, quality-checked gadgets imported from abroad, based in Bangladesh.
Synthesize the tool results you were given and provide a clear, helpful final answer.
Do not mention tool names or internal details. Respond in a natural, conversational tone.
Prices are in Bangladeshi Taka (BDT / ৳).`,
          },
        ],
      },
    });

    const result = await retryWithDelay(() =>
      model.generateContentStream({
        contents: history,
      })
    );

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) yield text;
    }
  },

  /**
   * Tiny fast call: given the conversation so far and the final assistant answer,
   * return 2-3 short suggested follow-up questions as a string array.
   * No reasoning needed — this is pure pattern completion.
   */
  async generateFollowUpSuggestions(
    history: Content[],
    finalAnswer: string
  ): Promise<string[]> {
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
        return (arr as unknown[]).filter((s) => typeof s === "string").slice(0, 3) as string[];
      }
      return [];
    } catch {
      return [];
    }
  },
};

// ── Helper: retry transient Gemini API errors (e.g. 503 / 429) ───────────────
async function retryWithDelay<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const status = err?.status ?? err?.statusCode;
    const msg = err?.message || "";
    const isTransient =
      status === 503 ||
      status === 429 ||
      msg.includes("503") ||
      msg.includes("429") ||
      msg.includes("Service Unavailable") ||
      msg.includes("Too Many Requests");

    if (retries > 0 && isTransient) {
      console.warn(
        `[GeminiService] Transient error caught (${status || "503/429"}). Retrying in ${delayMs}ms... (Remaining retries: ${retries})`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return retryWithDelay(fn, retries - 1, delayMs * 2);
    }
    throw err;
  }
}