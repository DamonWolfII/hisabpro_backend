import { Router } from "express";
import {
  createCategoryController,
  getCategoriesController,
  getCategoryByIdController,
  updateCategoryController,
  deleteCategoryController,
} from "./category.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";

const router = Router();

router.use(authenticate);

router.post(
  "/",
  authorize("dealer.categories.manage"),
  createCategoryController,
);

router.get("/", authorize("dealer.categories.manage"), getCategoriesController);

router.get(
  "/:id",
  authorize("dealer.categories.manage"),
  getCategoryByIdController,
);

router.patch(
  "/:id",
  authorize("dealer.categories.manage"),
  updateCategoryController,
);

router.delete(
  "/:id",
  authorize("dealer.categories.manage"),
  deleteCategoryController,
);

export default router;
