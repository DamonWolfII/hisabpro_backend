import { Router } from "express";

import {
  createProductController,
  getProductsController,
  getProductByIdController,
  updateProductController,
} from "./product.controller";

import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";

const router = Router();

router.use(authenticate);

// Create product
router.post("/", authorize("dealer.products.create"), createProductController);

// List products
router.get("/", authorize("dealer.products.view"), getProductsController);

// Get product by ID
router.get("/:id", authorize("dealer.products.view"), getProductByIdController);

// Update product
router.patch(
  "/:id",
  authorize("dealer.products.update"),
  updateProductController,
);

export default router;
