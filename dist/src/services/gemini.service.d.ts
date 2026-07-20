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
};
//# sourceMappingURL=gemini.service.d.ts.map