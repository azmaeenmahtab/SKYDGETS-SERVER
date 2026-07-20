import { Router } from "express";
import { contactController } from "../controllers/contact.controller.js";
import { contactMessageSchema } from "../validators/contact.validator.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.post("/", validate(contactMessageSchema), asyncHandler(contactController.create));
export default router;
//# sourceMappingURL=contact.routes.js.map