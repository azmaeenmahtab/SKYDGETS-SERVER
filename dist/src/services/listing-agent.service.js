/**
 * Listing Agent Service — orchestrates the 4-step AI pipeline.
 *
 * Each step is wrapped so a failure sets the draft to status: "failed"
 * with an errorMessage rather than crashing the request.
 *
 * Pipeline steps:
 * 1. gemini.analyzeImages(rawImages, rawNotes)
 * 2. gemini.classifyCategory(visionResult, leafCategories)
 * 3. gemini.generateListingCopy(visionResult, categoryInfo)
 * 4. pricing.suggestPriceRange(categoryPath, conditionGrade)
 */
import { aiDraftRepository } from "../repositories/ai-draft.repository.js";
import { categoryRepository } from "../repositories/category.repository.js";
import { geminiService } from "./gemini.service.js";
import { pricingService } from "./pricing.service.js";
export const listingAgentService = {
    async runListingPipeline(draftId) {
        const draft = await aiDraftRepository.findById(draftId);
        if (!draft) {
            throw new Error(`Draft not found: ${draftId}`);
        }
        const aiExtracted = {};
        try {
            // ── Step 1: Vision analysis ──────────────────────────────────────
            const visionResult = await geminiService.analyzeImages(draft.rawImages, draft.rawNotes);
            aiExtracted.detectedDevice = visionResult.detectedDevice;
            aiExtracted.detectedBrand = visionResult.detectedBrand;
            aiExtracted.detectedModel = visionResult.detectedModel;
            aiExtracted.detectedConditionGrade = visionResult.detectedConditionGrade;
            aiExtracted.detectedDefects = visionResult.detectedDefects;
            // ── Step 2: Category classification ──────────────────────────────
            const leafCategories = await categoryRepository.findLeafCategories();
            const leafCategoryData = leafCategories.map((c) => ({
                slug: c.slug,
                name: c.name,
                attributeSchema: c.attributeSchema.map((a) => ({
                    key: a.key,
                    label: a.label,
                    type: a.type,
                    options: a.options,
                    unit: a.unit,
                    required: a.required,
                })),
            }));
            const classification = await geminiService.classifyCategory(visionResult, leafCategoryData);
            // Look up the actual category by slug to get its _id and path
            const matchedCategory = leafCategories.find((c) => c.slug === classification.categorySlug);
            if (matchedCategory) {
                aiExtracted.suggestedCategorySlug = matchedCategory.slug;
                aiExtracted.suggestedCategoryId = matchedCategory._id;
                aiExtracted.suggestedAttributes = classification.suggestedAttributes;
            }
            else {
                // Fallback: use the first leaf category if AI picked an invalid slug
                const fallback = leafCategories[0];
                aiExtracted.suggestedCategorySlug = fallback?.slug ?? "";
                aiExtracted.suggestedCategoryId = fallback?._id;
                aiExtracted.suggestedAttributes = {};
            }
            // ── Step 3: Generate listing copy ────────────────────────────────
            const categoryInfo = matchedCategory
                ? { name: matchedCategory.name, slug: matchedCategory.slug }
                : { name: "Unknown", slug: "" };
            const copy = await geminiService.generateListingCopy(visionResult, categoryInfo);
            aiExtracted.suggestedTitle = copy.suggestedTitle;
            aiExtracted.suggestedDescription = copy.suggestedDescription;
            // ── Step 4: Pricing ──────────────────────────────────────────────
            const categoryPath = matchedCategory?.path ?? "";
            const pricing = await pricingService.suggestPriceRange(categoryPath, visionResult.detectedConditionGrade);
            aiExtracted.suggestedPriceRange = pricing;
            // ── All steps complete: update draft ─────────────────────────────
            await aiDraftRepository.update(draftId, {
                aiExtracted,
                status: "ready_for_review",
            });
        }
        catch (err) {
            // On any step failure: mark draft as failed with error message
            await aiDraftRepository.update(draftId, {
                aiExtracted, // Save whatever we got so far
                status: "failed",
                errorMessage: err.message || "Unknown pipeline error",
            });
        }
    },
};
//# sourceMappingURL=listing-agent.service.js.map