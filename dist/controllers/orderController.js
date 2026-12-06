"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.getOrders = getOrders;
exports.updateOrderStatus = updateOrderStatus;
const database_1 = require("../config/database");
async function createOrder(req, res) {
    const { items, alamat } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !alamat) {
        return res.status(400).json({ message: "Keranjang dan alamat wajib diisi" });
    }
    const conn = await database_1.db.getConnection();
    try {
        await conn.beginTransaction();
        let total = 0;
        const detail = [];
        for (const item of items) {
            const [rows] = await conn.query("SELECT id, harga, stok FROM produk WHERE id = ? FOR UPDATE", [item.produk_id]);
            if (rows.length === 0 || Number(item.jumlah) < 1 || rows[0].stok < item.jumlah) {
                throw new Error("Produk tidak ditemukan atau stok tidak cukup");
            }
            total += Number(rows[0].harga) * Number(item.jumlah);
            detail.push({
                produk_id: rows[0].id,
                jumlah: Number(item.jumlah),
                harga: Number(rows[0].harga)
            });
            await conn.query("UPDATE produk SET stok = stok - ? WHERE id = ?", [item.jumlah, rows[0].id]);
        }
        const [pesanan] = await conn.query("INSERT INTO pesanan (user_id, total, alamat, status) VALUES (?, ?, ?, 'menunggu')", [req.user.id, total, alamat]);
        for (const item of detail) {
            await conn.query(`INSERT INTO detail_pesanan (pesanan_id, produk_id, jumlah, harga)
         VALUES (?, ?, ?, ?)`, [pesanan.insertId, item.produk_id, item.jumlah, item.harga]);
        }
        await conn.query("INSERT INTO pembayaran (pesanan_id, metode, status) VALUES (?, 'transfer', 'belum dibayar')", [pesanan.insertId]);
        await conn.query("INSERT INTO pengiriman (pesanan_id, alamat, status) VALUES (?, ?, 'diproses')", [pesanan.insertId, alamat]);
        await conn.commit();
        res.status(201).json({
            message: "Pesanan berhasil dibuat",
            pesanan_id: pesanan.insertId,
            total
        });
    }
    catch (error) {
        await conn.rollback();
        res.status(400).json({ message: error.message || "Pesanan gagal dibuat" });
    }
    finally {
        conn.release();
    }
}
async function getOrders(req, res) {
    let rows;
    if (req.user?.role === "admin") {
        [rows] = await database_1.db.query(`SELECT pesanan.*, users.nama AS nama_user
       FROM pesanan JOIN users ON pesanan.user_id = users.id
       ORDER BY pesanan.id DESC`);
    }
    else {
        [rows] = await database_1.db.query("SELECT * FROM pesanan WHERE user_id = ? ORDER BY id DESC", [req.user.id]);
    }
    res.json(rows);
}
async function updateOrderStatus(req, res) {
    const { status } = req.body;
    const statusValid = ["menunggu", "diproses", "dikirim", "selesai", "dibatalkan"];
    if (!statusValid.includes(status)) {
        return res.status(400).json({ message: "Status pesanan tidak valid" });
    }
    const [result] = await database_1.db.query("UPDATE pesanan SET status = ? WHERE id = ?", [status, req.params.id]);
    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Pesanan tidak ditemukan" });
    }
    res.json({ message: "Status pesanan berhasil diubah" });
}
