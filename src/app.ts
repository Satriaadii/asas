import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import productRoutes from "./routes/productRoutes";
import pesananRoutes from "./routes/pesananRoutes";
import pembayaranRoutes from "./routes/pembayaranRoutes";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "API BAHAMAS berjalan" });
});

app.use("/api/auth", authRoutes);
app.use("/api/kategori", categoryRoutes);
app.use("/api/produk", productRoutes);
app.use("/api/pesanan", pesananRoutes);
app.use("/api/pembayaran", pembayaranRoutes);

app.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(400).json({ message: error.message || "Terjadi kesalahan" });
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log("Backend BAHAMAS berjalan di port " + port);
});