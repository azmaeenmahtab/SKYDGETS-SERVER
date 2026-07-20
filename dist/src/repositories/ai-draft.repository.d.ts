import { ObjectId } from "mongodb";
import type { AIListingDraft, AIListingDraftStatus } from "../types/ai-draft.types.js";
export declare const aiDraftRepository: {
    create(doc: Omit<AIListingDraft, "_id" | "createdAt" | "updatedAt">): Promise<AIListingDraft>;
    findById(id: string | ObjectId): Promise<AIListingDraft | null>;
    findAll(filter?: {
        status?: AIListingDraftStatus;
    }): Promise<AIListingDraft[]>;
    update(id: string | ObjectId, updates: Partial<AIListingDraft>): Promise<AIListingDraft | null>;
    findPendingReview(): Promise<AIListingDraft[]>;
};
//# sourceMappingURL=ai-draft.repository.d.ts.map