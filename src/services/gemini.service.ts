/**
 * Gemini Service — the ONLY file that imports the Gemini SDK directly.
 *
 * Three methods for the listing assistant pipeline:
 * 1. analyzeImages  — vision call to detect device/condition/defects
 * 2. classifyCategory — pick best-matching category from provided list
 * 3. generateListingCopy — produce title + description
 */
import { GoogleGenerativeAI } from "@google/generative-ai";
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
};
