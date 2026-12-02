import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";

import { createOpeningStockController } from "./stock.controller";

const router = Router();

router.use(authenticate);

router.post(
  "/opening",
  authorize("dealer.inventory.adjust"),
  createOpeningStockController,
);

export default router;
