import { productService } from "../services/product.service.js";
import { ApiError } from "../utils/ApiError.js";
export const productController = {
    async list(req, res) {
        const { categoryPath, search, sort, page, limit } = req.query;
        // Parse prices (multiply by 100 to convert from taka to poisha)
        const minPrice = req.query.minPrice ? Math.round(Number(req.query.minPrice) * 100) : undefined;
        const maxPrice = req.query.maxPrice ? Math.round(Number(req.query.maxPrice) * 100) : undefined;
        // Parse condition (supports comma-separated string or array)
        let condition = undefined;
        if (typeof req.query.condition === "string") {
            condition = req.query.condition.split(",");
        }
        else if (Array.isArray(req.query.condition)) {
            condition = req.query.condition;
        }
        // Parse status (supports comma-separated string or array, default to published)
        let status = undefined;
        if (typeof req.query.status === "string") {
            status = req.query.status.split(",");
        }
        else if (Array.isArray(req.query.status)) {
            status = req.query.status;
        }
        const result = await productService.listProducts({
            categoryPath: categoryPath,
            minPrice,
            maxPrice,
            condition,
            search: search,
            status,
            sort: sort,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined,
        });
        res.status(200).json(result);
    },
    async getBySlug(req, res) {
        const { slug } = req.params;
        const product = await productService.getProductBySlug(slug);
        res.status(200).json(product);
    },
    async create(req, res) {
        if (!req.user || !req.user.id) {
            throw new ApiError(401, "User unauthorized");
        }
        const product = await productService.createProduct(req.body, req.user.id);
        res.status(201).json(product);
    },
    async update(req, res) {
        const { id } = req.params;
        const product = await productService.updateProduct(id, req.body);
        res.status(200).json(product);
    },
    async remove(req, res) {
        const { id } = req.params;
        const success = await productService.softDelete(id);
        if (!success) {
            throw new ApiError(500, "Failed to archive product");
        }
        res.status(200).json({ success: true, message: "Product archived successfully" });
    },
};
//# sourceMappingURL=product.controller.js.map