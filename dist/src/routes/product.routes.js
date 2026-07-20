import { Router } from "express";
import { verifyJWT, requireAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { productController } from "../controllers/product.controller.js";
import { createProductSchema, updateProductSchema } from "../validators/product.validator.js";
import reviewRouter from "./review.routes.js";
const router = Router();
// Sub-resource routes
router.use("/:productId/reviews", reviewRouter);
// Public routes
router.get("/", asyncHandler(productController.list));
router.get("/:slug", asyncHandler(productController.getBySlug));
// Protected admin routes
router.post("/", verifyJWT, requireAdmin, validate(createProductSchema), asyncHandler(productController.create));
router.patch("/:id", verifyJWT, requireAdmin, validate(updateProductSchema), asyncHandler(productController.update));
router.delete("/:id", verifyJWT, requireAdmin, asyncHandler(productController.remove));
export default router;
//# sourceMappingURL=product.routes.js.map