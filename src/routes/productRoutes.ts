import { Router } from "express";
import {
  getProducts, getProductById, createProduct, updateProduct, deleteProduct
} from "../controllers/productController";
import { verifyToken, adminOnly } from "../middleware/authMiddleware";
import { uploadImage, validateImageContent } from "../middleware/uploadMiddleware";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", verifyToken, adminOnly, uploadImage.single("gambar"), validateImageContent, createProduct);
router.put("/:id", verifyToken, adminOnly, uploadImage.single("gambar"), validateImageContent, updateProduct);
router.delete("/:id", verifyToken, adminOnly, deleteProduct);

export default router;