import { Router } from "express";
import { verifyJWT, requireAdmin } from "../middlewares/auth.middleware.js";
import { cloudinary } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
router.post("/sign", verifyJWT, requireAdmin, asyncHandler(async (req, res) => {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = "skydgets";
    const paramsToSign = {
        timestamp,
        folder,
    };
    const signature = cloudinary.utils.api_sign_request(paramsToSign, env.CLOUDINARY_API_SECRET);
    res.status(200).json({
        signature,
        timestamp,
        folder,
        apiKey: env.CLOUDINARY_API_KEY,
        cloudName: env.CLOUDINARY_CLOUD_NAME,
    });
}));
export default router;
//# sourceMappingURL=upload.routes.js.map