import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { aiLimiter } from "../middlewares/rateLimiter.middleware.js";

// Placeholder — chat routes to be implemented in a future prompt
const router = Router();

// router.post("/", verifyJWT, aiLimiter, asyncHandler(chatController.sendMessage));

export default router;
