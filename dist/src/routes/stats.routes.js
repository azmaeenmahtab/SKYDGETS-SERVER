import { Router } from "express";
import { statsController } from "../controllers/stats.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.get("/summary", asyncHandler(statsController.getSummary));
export default router;
//# sourceMappingURL=stats.routes.js.map