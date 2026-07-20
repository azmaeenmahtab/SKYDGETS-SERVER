import type { ObjectId } from "mongodb";
export interface AttributeDef {
    key: string;
    label: string;
    type: "string" | "number" | "enum" | "boolean";
    options?: string[];
    unit?: string;
    filterable: boolean;
    required: boolean;
}
export interface Category {
    _id: ObjectId;
    name: string;
    slug: string;
    parentId: ObjectId | null;
    path: string;
    icon?: string;
    attributeSchema: AttributeDef[];
    isActive: boolean;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}
//# sourceMappingURL=category.types.d.ts.map