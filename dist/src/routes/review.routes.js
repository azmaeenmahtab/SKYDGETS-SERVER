import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { reviewController } from "../controllers/review.controller.js";
import { createReviewSchema } from "../validators/review.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";
// Set mergeParams: true to inherit the :productId route parameter from the parent product router
const router = Router({ mergeParams: true });
router.post("/", verifyJWT, validate(createReviewSchema), asyncHandler(reviewController.create));
router.get("/", asyncHandler(reviewController.list));
router.get("/eligibility", verifyJWT, asyncHandler(reviewController.checkEligibility));
export default router;
//# sourceMappingURL=review.routes.js.map