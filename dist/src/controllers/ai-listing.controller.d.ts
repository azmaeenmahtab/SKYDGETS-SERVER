import type { Request, Response } from "express";
export declare const aiListingController: {
    /**
     * POST /ai-listing/drafts
     * Create a draft (status: "processing"), run the pipeline synchronously,
     * return the completed draft.
     */
    create(req: Request, res: Response): Promise<void>;
    /**
     * GET /ai-listing/drafts
     * List drafts, filterable by ?status=
     */
    list(req: Request, res: Response): Promise<void>;
    /**
     * GET /ai-listing/drafts/:id
     */
    getById(req: Request, res: Response): Promise<void>;
    /**
     * PATCH /ai-listing/drafts/:id
     * Admin edits any field before publishing.
     */
    update(req: Request, res: Response): Promise<void>;
    /**
     * POST /ai-listing/drafts/:id/publish
     * Approve — calls productService.createProduct with the draft fields.
     */
    publish(req: Request, res: Response): Promise<void>;
    /**
     * POST /ai-listing/drafts/:id/reject
     */
    reject(req: Request, res: Response): Promise<void>;
    /**
     * POST /ai-listing/drafts/:id/retry
     * Re-run the pipeline on a failed draft.
     */
    retry(req: Request, res: Response): Promise<void>;
};
//# sourceMappingURL=ai-listing.controller.d.ts.map