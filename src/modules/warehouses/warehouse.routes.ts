import { Router } from "express";

import {
  createWarehouseController,
  getWarehousesController,
  getWarehouseByIdController,
  updateWarehouseController,
} from "./warehouse.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { requireBranchAccess } from "../../middleware/branch-access.middleware";

const router = Router();

router.use(authenticate);

// Create warehouse
router.post(
  "/",
  authorize("dealer.warehouses.manage"),
  requireBranchAccess((req) =>
    typeof req.body?.branchId === "string" ? req.body.branchId : undefined,
  ),
  createWarehouseController,
);

// List warehouses
router.get("/", authorize("dealer.warehouses.view"), getWarehousesController);

// Get warehouse by ID
router.get(
  "/:id",
  authorize("dealer.warehouses.view"),
  getWarehouseByIdController,
);

// Update warehouse
router.patch(
  "/:id",
  authorize("dealer.warehouses.manage"),
  updateWarehouseController,
);

export default router;
