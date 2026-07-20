import { Router } from "express";
import { verifyJWT, requireAdmin } from "../middlewares/auth.middleware.js";
import { aiLimiter } from "../middlewares/rateLimiter.middleware.js";

// Placeholder — AI listing routes to be implemented in a future prompt
const router = Router();

// router.post("/", verifyJWT, requireAdmin, aiLimiter, asyncHandler(aiListingController.create));
// router.get("/:id", verifyJWT, requireAdmin, asyncHandler(aiListingController.getById));

export default router;
