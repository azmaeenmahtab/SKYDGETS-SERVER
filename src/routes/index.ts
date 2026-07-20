import { Router } from "express";
import healthRouter from "./health.routes.js";
import productRouter from "./product.routes.js";
import orderRouter from "./order.routes.js";
import categoryRouter from "./category.routes.js";
import reviewRouter from "./review.routes.js";
import cartRouter from "./cart.routes.js";
import chatRouter from "./chat.routes.js";
import aiListingRouter from "./ai-listing.routes.js";
import uploadRouter from "./upload.routes.js";

const router = Router();

router.use(healthRouter);
router.use("/products", productRouter);
router.use("/orders", orderRouter);
router.use("/categories", categoryRouter);
router.use("/reviews", reviewRouter);
router.use("/cart", cartRouter);
router.use("/chat", chatRouter);
router.use("/ai-listing", aiListingRouter);
router.use("/upload", uploadRouter);

export default router;
