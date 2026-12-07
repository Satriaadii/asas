import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import productRoutes from "./routes/productRoutes";
import pesananRoutes from "./routes/pesananRoutes";
import pembayaranRoutes from "./routes/pembayaranRoutes";
import { db } from "./config/database";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "API BAHAMAS berjalan" });
});

app.get("/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Health check database gagal:", error);
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/kategori", categoryRoutes);
app.use("/api/produk", productRoutes);
app.use("/api/pesanan", pesananRoutes);
app.use("/api/pembayaran", pembayaranRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
});

app.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({ message: error.message || "Terjadi kesalahan" });
});

const port = Number(process.env.PORT || 3000);

if (require.main === module) {
  app.listen(port, "0.0.0.0", () => {
    console.log("Backend BAHAMAS berjalan di port " + port);
  });
}

export = app;