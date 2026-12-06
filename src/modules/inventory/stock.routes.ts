import { Router } from "express";

import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";

import {
  createOpeningStockController,
  getWarehouseStocksController,
} from "./stock.controller";

const router = Router();

router.use(authenticate);

router.post(
  "/opening",
  authorize("dealer.inventory.adjust"),
  createOpeningStockController,
);

router.get(
  "/stocks",
  authorize("dealer.inventory.view"),
  getWarehouseStocksController,
);

export default router;
