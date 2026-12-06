import { Response } from "express";
import { db } from "../config/database";
import { AuthRequest } from "../middleware/authMiddleware";

export async function getPembayaran(req: AuthRequest, res: Response) {
  let rows;

  if (req.user?.role === "admin") {
    [rows] = await db.query(
      `SELECT pembayaran.*, pesanan.id_user, pesanan.total_harga
       FROM pembayaran
       JOIN pesanan ON pembayaran.id_pesanan = pesanan.id
       ORDER BY pembayaran.id_pesanan DESC`
    );
  } else {
    [rows] = await db.query(
      `SELECT pembayaran.*, pesanan.id_user, pesanan.total_harga
       FROM pembayaran
       JOIN pesanan ON pembayaran.id_pesanan = pesanan.id
       WHERE pesanan.id_user = ?
       ORDER BY pembayaran.id_pesanan DESC`,
      [req.user!.id]
    );
  }

  res.json(rows);
}

export async function updateStatusPembayaran(req: AuthRequest, res: Response) {
  const { status } = req.body;
  const statusValid = ["menunggu", "berhasil", "gagal"];

  if (!statusValid.includes(status)) {
    return res.status(400).json({ message: "Status pembayaran tidak valid" });
  }

  const [result]: any = await db.query(
    `UPDATE pembayaran
     SET status = ?,
         tanggal_pembayaran = IF(? = 'berhasil', NOW(), NULL)
     WHERE id_pesanan = ?`,
    [status, status, req.params.pesananId]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Pembayaran tidak ditemukan" });
  }

  res.json({ message: "Status pembayaran berhasil diubah" });
}
