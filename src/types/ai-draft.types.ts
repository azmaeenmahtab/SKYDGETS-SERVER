import type { ObjectId } from "mongodb";

export interface AIExtracted {
  // Vision step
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

  // Classification step
  suggestedCategorySlug: string;
  suggestedCategoryId: ObjectId | string;
  suggestedAttributes: Record<string, string | number | boolean>;

  // Copy step
  suggestedTitle: string;
  suggestedDescription: string;

  // Pricing step
  suggestedPriceRange: {
    min: number | null;
    max: number | null;
    avg: number | null;
    comparableProductIds: (ObjectId | string)[];
    sampleSize: number;
  };
}

export type AIListingDraftStatus =
  | "processing"
  | "ready_for_review"
  | "approved"
  | "rejected"
  | "failed";

export interface AIListingDraft {
  _id: ObjectId;
  createdBy: ObjectId;
  rawImages: string[];
  rawNotes?: string;
  aiExtracted: Partial<AIExtracted>;
  status: AIListingDraftStatus;
  errorMessage?: string;
  finalProductId?: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
