import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { aiDraftRepository } from "../repositories/ai-draft.repository.js";
import { categoryRepository } from "../repositories/category.repository.js";
import { listingAgentService } from "../services/listing-agent.service.js";
import { productService } from "../services/product.service.js";
import { ApiError } from "../utils/ApiError.js";
import type { AIListingDraftStatus } from "../types/ai-draft.types.js";

export const aiListingController = {
  /**
   * POST /ai-listing/drafts
   * Create a draft (status: "processing"), run the pipeline synchronously,
   * return the completed draft.
   */
  async create(req: Request, res: Response): Promise<void> {
    if (!req.user?.id) {
      throw new ApiError(401, "User unauthorized");
    }

    const { rawImages, rawNotes } = req.body;

    // Create draft with "processing" status
    const draft = await aiDraftRepository.create({
      createdBy: new ObjectId(req.user.id),
      rawImages,
      rawNotes,
      aiExtracted: {},
      status: "processing",
    });

    // Run the pipeline synchronously
    await listingAgentService.runListingPipeline(draft._id.toString());

    // Fetch the updated draft (with pipeline results)
    const updatedDraft = await aiDraftRepository.findById(draft._id);
    res.status(201).json(updatedDraft);
  },

  /**
   * GET /ai-listing/drafts
   * List drafts, filterable by ?status=
   */
  async list(req: Request, res: Response): Promise<void> {
    const status = req.query.status as AIListingDraftStatus | undefined;
    const filter = status ? { status } : undefined;
    const drafts = await aiDraftRepository.findAll(filter);
    res.status(200).json(drafts);
  },

  /**
   * GET /ai-listing/drafts/:id
   */
  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const draft = await aiDraftRepository.findById(id as string);
    if (!draft) {
      throw new ApiError(404, "Draft not found");
    }
    res.status(200).json(draft);
  },

  /**
   * PATCH /ai-listing/drafts/:id
   * Admin edits any field before publishing.
   */
  async update(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const draft = await aiDraftRepository.findById(id as string);
    if (!draft) {
      throw new ApiError(404, "Draft not found");
    }

    // Build updates — merge edited fields into aiExtracted
    const {
      suggestedTitle,
      suggestedDescription,
      suggestedCategoryId,
      suggestedAttributes,
      detectedConditionGrade,
      price,
      brand,
      shortDescription,
    } = req.body;

    const aiExtracted = { ...draft.aiExtracted };

    if (suggestedTitle !== undefined) aiExtracted.suggestedTitle = suggestedTitle;
    if (suggestedDescription !== undefined)
      aiExtracted.suggestedDescription = suggestedDescription;
    if (suggestedCategoryId !== undefined) {
      aiExtracted.suggestedCategoryId = suggestedCategoryId;
      // Look up slug for the new category
      const cat = await categoryRepository.findById(suggestedCategoryId);
      if (cat) {
        aiExtracted.suggestedCategorySlug = cat.slug;
      }
    }
    if (suggestedAttributes !== undefined)
      aiExtracted.suggestedAttributes = suggestedAttributes;
    if (detectedConditionGrade !== undefined)
      aiExtracted.detectedConditionGrade = detectedConditionGrade;

    // Store extra overrides in the draft body level
    const updateDoc: any = { aiExtracted };
    if (price !== undefined) updateDoc.overridePrice = price;
    if (brand !== undefined) updateDoc.overrideBrand = brand;
    if (shortDescription !== undefined)
      updateDoc.overrideShortDescription = shortDescription;

    const updated = await aiDraftRepository.update(id as string, updateDoc);
    res.status(200).json(updated);
  },

  /**
   * POST /ai-listing/drafts/:id/publish
   * Approve — calls productService.createProduct with the draft fields.
   */
  async publish(req: Request, res: Response): Promise<void> {
    if (!req.user?.id) {
      throw new ApiError(401, "User unauthorized");
    }

    const { id } = req.params;
    const draft = await aiDraftRepository.findById(id as string);
    if (!draft) {
      throw new ApiError(404, "Draft not found");
    }

    if (draft.status === "approved") {
      throw new ApiError(400, "Draft is already published");
    }

    const ai = draft.aiExtracted;
    if (!ai.suggestedTitle || !ai.suggestedCategoryId) {
      throw new ApiError(
        400,
        "Draft is incomplete — title and category are required"
      );
    }

    // Resolve category for path
    const category = await categoryRepository.findById(
      ai.suggestedCategoryId as string
    );
    if (!category) {
      throw new ApiError(400, "Selected category no longer exists");
    }

    // Build product input — use overrides if present, fall back to AI suggestions
    const overridePrice = (draft as any).overridePrice;
    const overrideBrand = (draft as any).overrideBrand;
    const overrideShortDescription = (draft as any).overrideShortDescription;

    // Determine price: override > AI suggested midpoint > 0
    let price = overridePrice;
    if (!price && ai.suggestedPriceRange?.avg) {
      price = ai.suggestedPriceRange.avg;
    }
    if (!price) {
      throw new ApiError(400, "Price is required — set it manually before publishing");
    }

    const productInput = {
      title: ai.suggestedTitle,
      shortDescription:
        overrideShortDescription ||
        ai.suggestedDescription?.substring(0, 500) ||
        "",
      description: ai.suggestedDescription || "",
      categoryId: category._id.toString(),
      brand: overrideBrand || ai.detectedBrand || undefined,
      price,
      condition: ai.detectedConditionGrade || ("good" as const),
      attributes: ai.suggestedAttributes || {},
      images: draft.rawImages.map((url, idx) => ({
        url,
        alt: `${ai.suggestedTitle || "Product"} image ${idx + 1}`,
        isPrimary: idx === 0,
        order: idx,
      })),
      stock: 1,
      status: "published" as const,
    };

    // Reuse the EXISTING product creation path — single code path
    const product = await productService.createProduct(
      productInput,
      req.user.id
    );

    // Update the created product with AI source info
    // (productService.createProduct sets source: "manual" by default,
    //  so we patch it to "ai_listing_assistant")
    const { productRepository } = await import(
      "../repositories/product.repository.js"
    );
    await productRepository.update(product._id, {
      source: "ai_listing_assistant",
      aiDraftId: draft._id,
    });

    // Mark draft as approved
    await aiDraftRepository.update(id as string, {
      status: "approved",
      finalProductId: product._id,
    });

    const updatedDraft = await aiDraftRepository.findById(id as string);
    res.status(200).json({
      draft: updatedDraft,
      product,
    });
  },

  /**
   * POST /ai-listing/drafts/:id/reject
   */
  async reject(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const draft = await aiDraftRepository.findById(id as string);
    if (!draft) {
      throw new ApiError(404, "Draft not found");
    }
    if (draft.status === "approved") {
      throw new ApiError(400, "Cannot reject an already-approved draft");
    }

    await aiDraftRepository.update(id as string, { status: "rejected" });
    const updated = await aiDraftRepository.findById(id as string);
    res.status(200).json(updated);
  },

  /**
   * POST /ai-listing/drafts/:id/retry
   * Re-run the pipeline on a failed draft.
   */
  async retry(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const draft = await aiDraftRepository.findById(id as string);
    if (!draft) {
      throw new ApiError(404, "Draft not found");
    }
    if (draft.status !== "failed") {
      throw new ApiError(400, "Only failed drafts can be retried");
    }

    // Reset to processing
    await aiDraftRepository.update(id as string, {
      status: "processing",
      errorMessage: undefined,
    });

    // Re-run pipeline
    await listingAgentService.runListingPipeline(id as string);

    const updated = await aiDraftRepository.findById(id as string);
    res.status(200).json(updated);
  },
};
