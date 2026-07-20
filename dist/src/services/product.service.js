import { productRepository } from "../repositories/product.repository.js";
import { categoryRepository } from "../repositories/category.repository.js";
import { ApiError } from "../utils/ApiError.js";
import { slugify } from "../utils/slugify.js";
import { ObjectId } from "mongodb";
export const productService = {
    async validateProductAttributes(categoryId, attributes) {
        const category = await categoryRepository.findById(categoryId);
        if (!category) {
            throw new ApiError(400, "Category not found");
        }
        const errors = [];
        const schema = category.attributeSchema || [];
        for (const field of schema) {
            const val = attributes[field.key];
            if (val === undefined || val === null || val === "") {
                if (field.required) {
                    errors.push(`Attribute '${field.label}' (${field.key}) is required`);
                }
                continue;
            }
            if (field.type === "string" && typeof val !== "string") {
                errors.push(`Attribute '${field.label}' (${field.key}) must be a string`);
            }
            else if (field.type === "number" && typeof val !== "number") {
                errors.push(`Attribute '${field.label}' (${field.key}) must be a number`);
            }
            else if (field.type === "boolean" && typeof val !== "boolean") {
                errors.push(`Attribute '${field.label}' (${field.key}) must be a boolean`);
            }
            else if (field.type === "enum") {
                if (typeof val !== "string") {
                    errors.push(`Attribute '${field.label}' (${field.key}) must be a string (enum)`);
                }
                else if (field.options && !field.options.includes(val)) {
                    errors.push(`Attribute '${field.label}' (${field.key}) must be one of: ${field.options.join(", ")}`);
                }
            }
        }
        if (errors.length > 0) {
            throw new ApiError(400, `Attribute validation failed: ${errors.join("; ")}`);
        }
    },
    async generateUniqueSlug(title) {
        let slug = slugify(title);
        let collision = await productRepository.findBySlug(slug);
        while (collision) {
            const suffix = Math.random().toString(36).substring(2, 6);
            slug = `${slugify(title)}-${suffix}`;
            collision = await productRepository.findBySlug(slug);
        }
        return slug;
    },
    async createProduct(input, adminUserId) {
        // 1. Fetch category to retrieve categoryPath and ensure it exists
        const category = await categoryRepository.findById(input.categoryId);
        if (!category) {
            throw new ApiError(400, "Invalid categoryId");
        }
        // 2. Validate custom attributes
        await this.validateProductAttributes(input.categoryId, input.attributes);
        // 3. Generate unique slug
        const slug = await this.generateUniqueSlug(input.title);
        const productDoc = {
            title: input.title,
            slug,
            shortDescription: input.shortDescription,
            description: input.description,
            categoryId: new ObjectId(input.categoryId),
            categoryPath: category.path,
            brand: input.brand,
            price: input.price,
            compareAtPrice: input.compareAtPrice,
            condition: input.condition,
            attributes: input.attributes,
            images: input.images || [],
            stock: input.stock,
            status: input.status || "draft",
            source: "manual",
            ratingAvg: 0,
            ratingCount: 0,
            viewCount: 0,
            createdBy: new ObjectId(adminUserId),
        };
        return productRepository.create(productDoc);
    },
    async updateProduct(id, input) {
        const existing = await productRepository.findById(id);
        if (!existing) {
            throw new ApiError(404, "Product not found");
        }
        const updateDoc = {};
        // 1. If category changes, validate attributes and update categoryId/categoryPath
        let categoryId = existing.categoryId;
        if (input.categoryId && input.categoryId !== existing.categoryId.toString()) {
            categoryId = new ObjectId(input.categoryId);
            const category = await categoryRepository.findById(categoryId);
            if (!category) {
                throw new ApiError(400, "Invalid categoryId");
            }
            updateDoc.categoryId = categoryId;
            updateDoc.categoryPath = category.path;
        }
        // 2. Validate attributes if attributes or categoryId changed
        if (input.attributes || input.categoryId) {
            const mergedAttributes = {
                ...existing.attributes,
                ...(input.attributes || {}),
            };
            await this.validateProductAttributes(categoryId, mergedAttributes);
            updateDoc.attributes = mergedAttributes;
        }
        // 3. Update basic fields
        if (input.title !== undefined) {
            updateDoc.title = input.title;
            if (input.title !== existing.title) {
                updateDoc.slug = await this.generateUniqueSlug(input.title);
            }
        }
        if (input.shortDescription !== undefined)
            updateDoc.shortDescription = input.shortDescription;
        if (input.description !== undefined)
            updateDoc.description = input.description;
        if (input.brand !== undefined)
            updateDoc.brand = input.brand;
        if (input.price !== undefined)
            updateDoc.price = input.price;
        if (input.compareAtPrice !== undefined)
            updateDoc.compareAtPrice = input.compareAtPrice;
        if (input.condition !== undefined)
            updateDoc.condition = input.condition;
        if (input.images !== undefined)
            updateDoc.images = input.images;
        if (input.stock !== undefined)
            updateDoc.stock = input.stock;
        if (input.status !== undefined)
            updateDoc.status = input.status;
        return productRepository.update(id, updateDoc);
    },
    async listProducts(query) {
        const page = Number(query.page) || 1;
        const limit = Number(query.limit) || 12;
        const filter = {
            categoryPath: query.categoryPath,
            minPrice: query.minPrice,
            maxPrice: query.maxPrice,
            condition: query.condition,
            search: query.search,
            status: query.status,
        };
        const { items, total } = await productRepository.list({
            filter,
            sort: query.sort,
            page,
            limit,
        });
        const totalPages = Math.ceil(total / limit);
        return {
            items,
            total,
            page,
            totalPages,
        };
    },
    async getProductBySlug(slug) {
        const product = await productRepository.findBySlug(slug);
        if (!product) {
            throw new ApiError(404, "Product not found");
        }
        return product;
    },
    async softDelete(id) {
        const existing = await productRepository.findById(id);
        if (!existing) {
            throw new ApiError(404, "Product not found");
        }
        return productRepository.softDelete(id);
    },
};
//# sourceMappingURL=product.service.js.map