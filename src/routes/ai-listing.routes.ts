import { Router } from "express";
import { verifyJWT, requireAdmin } from "../middlewares/auth.middleware.js";
import { aiLimiter } from "../middlewares/rateLimiter.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { aiListingController } from "../controllers/ai-listing.controller.js";
import { createDraftSchema, updateDraftSchema } from "../validators/ai-draft.validator.js";

const router = Router();

// POST /drafts — create draft + run pipeline (rate-limited)
router.post(
  "/drafts",
  verifyJWT,
  requireAdmin,
  aiLimiter,
  validate(createDraftSchema),
  asyncHandler(aiListingController.create)
);

// GET /drafts — list all drafts (filterable by ?status=)
router.get(
  "/drafts",
  verifyJWT,
  requireAdmin,
  asyncHandler(aiListingController.list)
);

// GET /drafts/:id — single draft detail
router.get(
  "/drafts/:id",
  verifyJWT,
  requireAdmin,
  asyncHandler(aiListingController.getById)
);

// PATCH /drafts/:id — admin edits fields before publishing
router.patch(
  "/drafts/:id",
  verifyJWT,
  requireAdmin,
  validate(updateDraftSchema),
  asyncHandler(aiListingController.update)
);

// POST /drafts/:id/publish — approve and create product
router.post(
  "/drafts/:id/publish",
  verifyJWT,
  requireAdmin,
  asyncHandler(aiListingController.publish)
);

// POST /drafts/:id/reject — reject draft
router.post(
  "/drafts/:id/reject",
  verifyJWT,
  requireAdmin,
  asyncHandler(aiListingController.reject)
);

// POST /drafts/:id/retry — re-run failed pipeline
router.post(
  "/drafts/:id/retry",
  verifyJWT,
  requireAdmin,
  asyncHandler(aiListingController.retry)
);

export default router;
