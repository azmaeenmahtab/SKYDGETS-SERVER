import { z } from "zod";
export declare const productImageSchema: z.ZodObject<{
    url: z.ZodString;
    alt: z.ZodDefault<z.ZodString>;
    isPrimary: z.ZodDefault<z.ZodBoolean>;
    order: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    url: string;
    alt: string;
    isPrimary: boolean;
    order: number;
}, {
    url: string;
    alt?: string | undefined;
    isPrimary?: boolean | undefined;
    order?: number | undefined;
}>;
export declare const createProductSchema: z.ZodObject<{
    title: z.ZodString;
    shortDescription: z.ZodString;
    description: z.ZodString;
    categoryId: z.ZodString;
    brand: z.ZodOptional<z.ZodString>;
    price: z.ZodNumber;
    compareAtPrice: z.ZodOptional<z.ZodNumber>;
    condition: z.ZodEnum<["new", "like_new", "good", "fair", "for_parts"]>;
    attributes: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean]>>>;
    images: z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        alt: z.ZodDefault<z.ZodString>;
        isPrimary: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        alt: string;
        isPrimary: boolean;
        order: number;
    }, {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
        order?: number | undefined;
    }>, "many">;
    stock: z.ZodDefault<z.ZodNumber>;
    status: z.ZodDefault<z.ZodEnum<["draft", "published", "archived"]>>;
}, "strip", z.ZodTypeAny, {
    status: "draft" | "published" | "archived";
    price: number;
    title: string;
    description: string;
    condition: "new" | "like_new" | "good" | "fair" | "for_parts";
    shortDescription: string;
    categoryId: string;
    attributes: Record<string, string | number | boolean>;
    images: {
        url: string;
        alt: string;
        isPrimary: boolean;
        order: number;
    }[];
    stock: number;
    brand?: string | undefined;
    compareAtPrice?: number | undefined;
}, {
    price: number;
    title: string;
    description: string;
    condition: "new" | "like_new" | "good" | "fair" | "for_parts";
    shortDescription: string;
    categoryId: string;
    images: {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
        order?: number | undefined;
    }[];
    status?: "draft" | "published" | "archived" | undefined;
    brand?: string | undefined;
    compareAtPrice?: number | undefined;
    attributes?: Record<string, string | number | boolean> | undefined;
    stock?: number | undefined;
}>;
export declare const updateProductSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    shortDescription: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodString>;
    brand: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    price: z.ZodOptional<z.ZodNumber>;
    compareAtPrice: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    condition: z.ZodOptional<z.ZodEnum<["new", "like_new", "good", "fair", "for_parts"]>>;
    attributes: z.ZodOptional<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber, z.ZodBoolean]>>>>;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        alt: z.ZodDefault<z.ZodString>;
        isPrimary: z.ZodDefault<z.ZodBoolean>;
        order: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        alt: string;
        isPrimary: boolean;
        order: number;
    }, {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
        order?: number | undefined;
    }>, "many">>;
    stock: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<["draft", "published", "archived"]>>>;
}, "strip", z.ZodTypeAny, {
    status?: "draft" | "published" | "archived" | undefined;
    price?: number | undefined;
    title?: string | undefined;
    description?: string | undefined;
    brand?: string | undefined;
    condition?: "new" | "like_new" | "good" | "fair" | "for_parts" | undefined;
    shortDescription?: string | undefined;
    categoryId?: string | undefined;
    compareAtPrice?: number | undefined;
    attributes?: Record<string, string | number | boolean> | undefined;
    images?: {
        url: string;
        alt: string;
        isPrimary: boolean;
        order: number;
    }[] | undefined;
    stock?: number | undefined;
}, {
    status?: "draft" | "published" | "archived" | undefined;
    price?: number | undefined;
    title?: string | undefined;
    description?: string | undefined;
    brand?: string | undefined;
    condition?: "new" | "like_new" | "good" | "fair" | "for_parts" | undefined;
    shortDescription?: string | undefined;
    categoryId?: string | undefined;
    compareAtPrice?: number | undefined;
    attributes?: Record<string, string | number | boolean> | undefined;
    images?: {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
        order?: number | undefined;
    }[] | undefined;
    stock?: number | undefined;
}>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
//# sourceMappingURL=product.validator.d.ts.map