"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyToken = verifyToken;
exports.adminOnly = adminOnly;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function verifyToken(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Token tidak ditemukan" });
    }
    try {
        const token = header.split(" ")[1];
        const data = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "bahamas_secret");
        req.user = data;
        next();
    }
    catch {
        return res.status(401).json({ message: "Token tidak valid" });
    }
}
function adminOnly(req, res, next) {
    if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Akses hanya untuk admin" });
    }
    next();
}
