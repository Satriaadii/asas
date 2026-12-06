"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const pembayaranController_1 = require("../controllers/pembayaranController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
router.get("/", authMiddleware_1.verifyToken, pembayaranController_1.getPembayaran);
router.put("/:pesananId/status", authMiddleware_1.verifyToken, authMiddleware_1.adminOnly, pembayaranController_1.updateStatusPembayaran);
exports.default = router;
