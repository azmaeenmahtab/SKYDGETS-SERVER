import { categoryRepository } from "../repositories/category.repository.js";
import { ApiError } from "../utils/ApiError.js";
export const categoryService = {
    async listCategories() {
        return categoryRepository.findAll();
    },
    async getCategoryBySlug(slug) {
        const category = await categoryRepository.findBySlug(slug);
        if (!category) {
            throw new ApiError(404, `Category not found for slug: ${slug}`);
        }
        return category;
    },
};
//# sourceMappingURL=category.service.js.map