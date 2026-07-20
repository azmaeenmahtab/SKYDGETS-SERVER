import { Router } from "express";
import healthRouter from "./health.routes.js";
import productRouter from "./product.routes.js";
import orderRouter from "./order.routes.js";
import categoryRouter from "./category.routes.js";
import cartRouter from "./cart.routes.js";
import chatRouter from "./chat.routes.js";
import aiListingRouter from "./ai-listing.routes.js";
import uploadRouter from "./upload.routes.js";
import statsRouter from "./stats.routes.js";
import contactRouter from "./contact.routes.js";

const router = Router();

router.use(healthRouter);
router.use("/products", productRouter);
router.use("/orders", orderRouter);
router.use("/categories", categoryRouter);
router.use("/cart", cartRouter);
router.use("/chat", chatRouter);

router.use("/ai-listing", aiListingRouter);
router.use("/upload", uploadRouter);
router.use("/stats", statsRouter);
router.use("/contact", contactRouter);


export default router;

