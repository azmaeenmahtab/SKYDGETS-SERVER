import { productRepository } from "../repositories/product.repository.js";
import { categoryRepository } from "../repositories/category.repository.js";
import { orderRepository } from "../repositories/order.repository.js";
export const statsService = {
    async getSummary() {
        const [totalProducts, totalCategories, totalOrdersFulfilled] = await Promise.all([
            productRepository.count({ status: "published" }),
            categoryRepository.count(),
            orderRepository.count({ orderStatus: "delivered" }),
        ]);
        return {
            totalProducts,
            totalCategories,
            totalOrdersFulfilled,
        };
    },
};
//# sourceMappingURL=stats.service.js.map