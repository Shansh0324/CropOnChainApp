import { Router } from "express";
import { getCropPricesHandler } from "./cropPrices.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

// GET /api/crop-prices?crop=Wheat
router.get("/", authMiddleware, getCropPricesHandler);

export default router;
