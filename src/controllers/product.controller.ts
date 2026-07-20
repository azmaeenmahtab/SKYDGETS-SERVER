import type { Request, Response } from "express";
import { productService } from "../services/product.service.js";
import { ApiError } from "../utils/ApiError.js";

export const productController = {
  async list(req: Request, res: Response): Promise<void> {
    const { categoryPath, search, sort, page, limit } = req.query;

    // Parse prices (multiply by 100 to convert from taka to poisha)
    const minPrice = req.query.minPrice ? Math.round(Number(req.query.minPrice) * 100) : undefined;
    const maxPrice = req.query.maxPrice ? Math.round(Number(req.query.maxPrice) * 100) : undefined;

    // Parse condition (supports comma-separated string or array)
    let condition: string | string[] | undefined = undefined;
    if (typeof req.query.condition === "string") {
      condition = req.query.condition.split(",");
    } else if (Array.isArray(req.query.condition)) {
      condition = req.query.condition as string[];
    }

    // Parse status (supports comma-separated string or array, default to published)
    let status: string | string[] | undefined = undefined;
    if (typeof req.query.status === "string") {
      status = req.query.status.split(",");
    } else if (Array.isArray(req.query.status)) {
      status = req.query.status as string[];
    }

    const result = await productService.listProducts({
      categoryPath: categoryPath as string,
      minPrice,
      maxPrice,
      condition,
      search: search as string,
      status,
      sort: sort as string,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    res.status(200).json(result);
  },

  async getBySlug(req: Request, res: Response): Promise<void> {
    const { slug } = req.params;
    const product = await productService.getProductBySlug(slug as string);
    res.status(200).json(product);
  },

  async create(req: Request, res: Response): Promise<void> {
    if (!req.user || !req.user.id) {
      throw new ApiError(401, "User unauthorized");
    }
    const product = await productService.createProduct(req.body, req.user.id);
    res.status(201).json(product);
  },

  async update(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const product = await productService.updateProduct(id as string, req.body);
    res.status(200).json(product);
  },

  async remove(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const success = await productService.softDelete(id as string);
    if (!success) {
      throw new ApiError(500, "Failed to archive product");
    }
    res.status(200).json({ success: true, message: "Product archived successfully" });
  },
};
