"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPembayaran = getPembayaran;
exports.updateStatusPembayaran = updateStatusPembayaran;
const database_1 = require("../config/database");
async function getPembayaran(req, res) {
    let rows;
    if (req.user?.role === "admin") {
        [rows] = await database_1.db.query(`SELECT pembayaran.*, pesanan.id_user, pesanan.total_harga
       FROM pembayaran
       JOIN pesanan ON pembayaran.id_pesanan = pesanan.id
       ORDER BY pembayaran.id_pesanan DESC`);
    }
    else {
        [rows] = await database_1.db.query(`SELECT pembayaran.*, pesanan.id_user, pesanan.total_harga
       FROM pembayaran
       JOIN pesanan ON pembayaran.id_pesanan = pesanan.id
       WHERE pesanan.id_user = ?
       ORDER BY pembayaran.id_pesanan DESC`, [req.user.id]);
    }
    res.json(rows);
}
async function updateStatusPembayaran(req, res) {
    const { status } = req.body;
    const statusValid = ["menunggu", "berhasil", "gagal"];
    if (!statusValid.includes(status)) {
        return res.status(400).json({ message: "Status pembayaran tidak valid" });
    }
    const [result] = await database_1.db.query(`UPDATE pembayaran
     SET status = ?,
         tanggal_pembayaran = IF(? = 'berhasil', NOW(), NULL)
     WHERE id_pesanan = ?`, [status, status, req.params.pesananId]);
    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Pembayaran tidak ditemukan" });
    }
    res.json({ message: "Status pembayaran berhasil diubah" });
}
