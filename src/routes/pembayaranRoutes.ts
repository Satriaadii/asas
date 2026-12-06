import { Router } from "express";
import {
  getPembayaran, updateStatusPembayaran
} from "../controllers/pembayaranController";
import { verifyToken, adminOnly } from "../middleware/authMiddleware";

const router = Router();

router.get("/", verifyToken, getPembayaran);
router.put("/:pesananId/status", verifyToken, adminOnly, updateStatusPembayaran);

export default router;
