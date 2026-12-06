import { Router } from "express";
import {
  createPesanan, getPesanan, getPesananById, updateStatusPesanan
} from "../controllers/pesananController";
import { verifyToken, adminOnly } from "../middleware/authMiddleware";

const router = Router();

router.post("/", verifyToken, createPesanan);
router.get("/", verifyToken, getPesanan);
router.get("/:id", verifyToken, getPesananById);
router.put("/:id/status", verifyToken, adminOnly, updateStatusPesanan);

export default router;