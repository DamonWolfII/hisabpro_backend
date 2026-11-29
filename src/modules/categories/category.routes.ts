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

router.post("/", authorize("categories.create"), createCategoryController);

router.get("/", authorize("categories.view"), getCategoriesController);

router.get("/:id", authorize("categories.view"), getCategoryByIdController);

router.patch("/:id", authorize("categories.update"), updateCategoryController);

router.delete("/:id", authorize("categories.delete"), deleteCategoryController);

export default router;
