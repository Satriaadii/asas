import { Router } from "express";
import {
  getCategories, createCategory, updateCategory, deleteCategory
} from "../controllers/categoryController";
import { verifyToken, adminOnly } from "../middleware/authMiddleware";

const router = Router();

router.get("/", getCategories);
router.post("/", verifyToken, adminOnly, createCategory);
router.put("/:id", verifyToken, adminOnly, updateCategory);
router.delete("/:id", verifyToken, adminOnly, deleteCategory);

export default router;