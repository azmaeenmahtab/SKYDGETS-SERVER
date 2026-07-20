import { Router } from "express";
import { categoryController } from "../controllers/category.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/", asyncHandler(categoryController.list));
router.get("/:slug", asyncHandler(categoryController.getBySlug));
export default router;
//# sourceMappingURL=category.routes.js.map