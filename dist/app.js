"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const categoryRoutes_1 = __importDefault(require("./routes/categoryRoutes"));
const productRoutes_1 = __importDefault(require("./routes/productRoutes"));
const pesananRoutes_1 = __importDefault(require("./routes/pesananRoutes"));
const pembayaranRoutes_1 = __importDefault(require("./routes/pembayaranRoutes"));
const database_1 = require("./config/database");
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get("/", (_req, res) => {
    res.json({ message: "API BAHAMAS berjalan" });
});
app.get("/health", async (_req, res) => {
    try {
        await database_1.db.query("SELECT 1");
        res.json({ status: "ok", database: "connected" });
    }
    catch (error) {
        console.error("Health check database gagal:", error);
        res.status(503).json({ status: "error", database: "unavailable" });
    }
});
app.use("/api/auth", authRoutes_1.default);
app.use("/api/kategori", categoryRoutes_1.default);
app.use("/api/produk", productRoutes_1.default);
app.use("/api/pesanan", pesananRoutes_1.default);
app.use("/api/pembayaran", pembayaranRoutes_1.default);
app.use((_req, res) => {
    res.status(404).json({ message: "Endpoint tidak ditemukan" });
});
app.use((error, _req, res, _next) => {
    res.status(400).json({ message: error.message || "Terjadi kesalahan" });
});
const port = Number(process.env.PORT || 3000);
if (require.main === module) {
    app.listen(port, "0.0.0.0", () => {
        console.log("Backend BAHAMAS berjalan di port " + port);
    });
}
module.exports = app;
