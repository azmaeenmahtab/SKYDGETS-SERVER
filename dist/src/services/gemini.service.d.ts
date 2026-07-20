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
import { type Content, type Tool, type FunctionCall } from "@google/generative-ai";
export interface VisionResult {
    detectedDevice: string;
    detectedBrand: string;
    detectedModel: string;
    detectedConditionGrade: "new" | "like_new" | "good" | "fair" | "for_parts";
    detectedDefects: string[];
}
export interface ClassificationResult {
    categorySlug: string;
    suggestedAttributes: Record<string, string | number | boolean>;
}
export interface CopyResult {
    suggestedTitle: string;
    suggestedDescription: string;
}
export declare const geminiService: {
    /**
     * Step 1 — Vision call: detect device, brand, model, condition, defects.
     * Retries once on JSON parse failure with an explicit follow-up.
     */
    analyzeImages(imageUrls: string[], notes?: string): Promise<VisionResult>;
    /**
     * Step 2 — Category classification: pick the best-matching category
     * from the provided list and fill in attribute values.
     */
    classifyCategory(detectedInfo: VisionResult, leafCategories: Array<{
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
    }>): Promise<ClassificationResult>;
    /**
     * Step 3 — Generate listing copy: title + description.
     */
    generateListingCopy(detectedInfo: VisionResult, categoryInfo: {
        name: string;
        slug: string;
    }): Promise<CopyResult>;
    /**
     * Run one chat turn. Sends history + the new user message to Gemini with
     * tool definitions. Returns either:
     *   { finalText: string } — model produced a final answer (no more tool calls)
     *   { toolCalls: FunctionCall[] } — model wants to invoke tools
     */
    runChatTurn(history: Content[], userMessage: string, tools: Tool[]): Promise<{
        finalText: string | null;
        toolCalls: FunctionCall[];
    }>;
    /**
     * Stream the final answer token-by-token once no more tool calls are pending.
     * `history` should include all prior turns + tool results.
     * Yields text chunks as they arrive from the SDK.
     */
    streamFinalAnswer(history: Content[]): AsyncGenerator<string>;
    /**
     * Tiny fast call: given the conversation so far and the final assistant answer,
     * return 2-3 short suggested follow-up questions as a string array.
     * No reasoning needed — this is pure pattern completion.
     */
    generateFollowUpSuggestions(history: Content[], finalAnswer: string): Promise<string[]>;
};
//# sourceMappingURL=gemini.service.d.ts.map