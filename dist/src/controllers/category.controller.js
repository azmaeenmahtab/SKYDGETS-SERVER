import { categoryService } from "../services/category.service.js";
export const categoryController = {
    list: async (req, res) => {
        const categories = await categoryService.listCategories();
        res.status(200).json(categories);
    },
    getBySlug: async (req, res) => {
        const { slug } = req.params;
        const category = await categoryService.getCategoryBySlug(slug);
        res.status(200).json(category);
    },
};
//# sourceMappingURL=category.controller.js.map