import type { Request, Response } from "express";
import { categoryService } from "../services/category.service.js";

export const categoryController = {
  list: async (req: Request, res: Response): Promise<void> => {
    const categories = await categoryService.listCategories();
    res.status(200).json(categories);
  },

  getBySlug: async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params;
    const category = await categoryService.getCategoryBySlug(slug as string);
    res.status(200).json(category);
  },
};
