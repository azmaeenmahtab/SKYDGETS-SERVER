/**
 * Pricing Service — queries comparable published products to suggest a price range.
 *
 * If no comparables exist (sampleSize === 0), returns all nulls
 * so the frontend can show "not enough data yet, set manually".
 */
import { productRepository } from "../repositories/product.repository.js";

// Condition adjacency map — same or ±1 grade is "comparable"
const CONDITION_ORDER = ["new", "like_new", "good", "fair", "for_parts"] as const;

function getAdjacentConditions(grade: string): string[] {
  const idx = CONDITION_ORDER.indexOf(grade as typeof CONDITION_ORDER[number]);
  if (idx === -1) return [grade];

  const adjacent: string[] = [grade];
  if (idx > 0) adjacent.push(CONDITION_ORDER[idx - 1]);
  if (idx < CONDITION_ORDER.length - 1) adjacent.push(CONDITION_ORDER[idx + 1]);
  return adjacent;
}

export interface PriceRangeResult {
  min: number | null;
  max: number | null;
  avg: number | null;
  comparableProductIds: string[];
  sampleSize: number;
}

export const pricingService = {
  async suggestPriceRange(
    categoryPath: string,
    conditionGrade: string
  ): Promise<PriceRangeResult> {
    const conditions = getAdjacentConditions(conditionGrade);

    // Query published products with same categoryPath and same/adjacent condition
    const { items } = await productRepository.list({
      filter: {
        categoryPath,
        condition: conditions,
        status: "published",
      },
      sort: "price_asc",
      page: 1,
      limit: 50, // cap for pricing comparison
    });

    if (items.length === 0) {
      return {
        min: null,
        max: null,
        avg: null,
        comparableProductIds: [],
        sampleSize: 0,
      };
    }

    const prices = items.map((p) => p.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    const comparableProductIds = items.map((p) => p._id.toString());

    return {
      min,
      max,
      avg,
      comparableProductIds,
      sampleSize: items.length,
    };
  },
};
