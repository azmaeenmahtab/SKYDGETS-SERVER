import { categoryRepository } from "../repositories/category.repository.js";
import { ApiError } from "../utils/ApiError.js";
import type { Category } from "../types/category.types.js";

export const categoryService = {
  async listCategories(): Promise<Category[]> {
    return categoryRepository.findAll();
  },

  async getCategoryBySlug(slug: string): Promise<Category> {
    const category = await categoryRepository.findBySlug(slug);
    if (!category) {
      throw new ApiError(404, `Category not found for slug: ${slug}`);
    }
    return category;
  },
};
