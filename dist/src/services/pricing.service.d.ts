export interface PriceRangeResult {
    min: number | null;
    max: number | null;
    avg: number | null;
    comparableProductIds: string[];
    sampleSize: number;
}
export declare const pricingService: {
    suggestPriceRange(categoryPath: string, conditionGrade: string): Promise<PriceRangeResult>;
};
//# sourceMappingURL=pricing.service.d.ts.map