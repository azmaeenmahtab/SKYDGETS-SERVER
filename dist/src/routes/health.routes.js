import { Router } from "express";
import { getDb } from "../config/db.js";
import { verifyJWT, requireAdmin } from "../middlewares/auth.middleware.js";
const router = Router();
/**
 * GET /api/v1/health
 * Verifies the server is running AND the MongoDB connection is live.
 */
router.get("/health", async (req, res) => {
    await getDb(); // throws if connection fails — caught by error middleware
    res.json({
        status: "ok",
        db: "connected",
        timestamp: new Date().toISOString(),
    });
});
/**
 * GET /api/v1/health/protected
 * Test route for JWT verification
 */
router.get("/health/protected", verifyJWT, (req, res) => {
    res.json({
        status: "ok",
        message: "You have accessed a protected route",
        user: req.user,
    });
});
/**
 * GET /api/v1/health/admin-only
 * Test route for admin-only verification
 */
router.get("/health/admin-only", verifyJWT, requireAdmin, (req, res) => {
    res.json({
        status: "ok",
        message: "You have accessed an admin-only route",
        user: req.user,
    });
});
export default router;
//# sourceMappingURL=health.routes.js.map