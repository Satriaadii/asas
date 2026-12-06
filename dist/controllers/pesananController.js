"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPesanan = createPesanan;
exports.getPesanan = getPesanan;
exports.getPesananById = getPesananById;
exports.updateStatusPesanan = updateStatusPesanan;
const database_1 = require("../config/database");
const METODE_VALID = ["transfer", "qris", "cod"];
async function createPesanan(req, res) {
    const { items, alamat, metode_pembayaran } = req.body;
    const metode = metode_pembayaran || "transfer";
    if (!Array.isArray(items) || items.length === 0 || typeof alamat !== "string" || !alamat.trim()) {
        return res.status(400).json({ message: "Keranjang dan alamat pengiriman wajib diisi" });
    }
    if (!METODE_VALID.includes(metode)) {
        return res.status(400).json({ message: "Metode pembayaran tidak valid" });
    }
    const conn = await database_1.db.getConnection();
    try {
        await conn.beginTransaction();
        const alamatKirim = alamat.trim();
        let total = 0;
        const detail = [];
        for (const item of items) {
            const jumlah = Number(item.jumlah);
            if (!Number.isInteger(jumlah) || jumlah < 1) {
                throw new Error("Jumlah produk tidak valid");
            }
            const [rows] = await conn.query("SELECT id, harga, stok FROM produk WHERE id = ? FOR UPDATE", [item.id_produk ?? item.produk_id]);
            if (rows.length === 0 || rows[0].stok < jumlah) {
                throw new Error("Produk tidak ditemukan atau stok tidak cukup");
            }
            const harga = Number(rows[0].harga);
            const subtotal = harga * jumlah;
            total += subtotal;
            detail.push({ id_produk: rows[0].id, jumlah, harga, subtotal });
            await conn.query("UPDATE produk SET stok = stok - ? WHERE id = ?", [jumlah, rows[0].id]);
        }
        const [pesanan] = await conn.query("INSERT INTO pesanan (id_user, total_harga, status) VALUES (?, ?, 'pending')", [req.user.id, total]);
        for (const d of detail) {
            await conn.query(`INSERT INTO detail_pesanan (id_pesanan, id_produk, jumlah, harga, subtotal)
         VALUES (?, ?, ?, ?, ?)`, [pesanan.insertId, d.id_produk, d.jumlah, d.harga, d.subtotal]);
        }
        await conn.query(`INSERT INTO pembayaran (id_pesanan, metode_pembayaran, jumlah_bayar, status)
       VALUES (?, ?, ?, 'menunggu')`, [pesanan.insertId, metode, total]);
        await conn.query("INSERT INTO pengiriman (id_pesanan, alamat_pengiriman, status) VALUES (?, ?, 'menunggu')", [pesanan.insertId, alamatKirim]);
        await conn.commit();
        res.status(201).json({
            message: "Pesanan berhasil dibuat",
            pesanan_id: pesanan.insertId,
            total_harga: total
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
async function getPesanan(req, res) {
    let rows;
    if (req.user?.role === "admin") {
        [rows] = await database_1.db.query(`SELECT pesanan.*, users.nama AS nama_user
       FROM pesanan JOIN users ON pesanan.id_user = users.id
       ORDER BY pesanan.id DESC`);
    }
    else {
        [rows] = await database_1.db.query("SELECT * FROM pesanan WHERE id_user = ? ORDER BY id DESC", [req.user.id]);
    }
    res.json(rows);
}
async function getPesananById(req, res) {
    const [rows] = await database_1.db.query(`SELECT pesanan.*, users.nama AS nama_user
     FROM pesanan JOIN users ON pesanan.id_user = users.id
     WHERE pesanan.id = ?`, [req.params.id]);
    // User biasa hanya boleh melihat pesanannya sendiri
    if (rows.length === 0 || (req.user.role !== "admin" && rows[0].id_user !== req.user.id)) {
        return res.status(404).json({ message: "Pesanan tidak ditemukan" });
    }
    const [items] = await database_1.db.query(`SELECT detail_pesanan.*, produk.nama_produk, produk.merek
     FROM detail_pesanan
     LEFT JOIN produk ON detail_pesanan.id_produk = produk.id
     WHERE detail_pesanan.id_pesanan = ?
     ORDER BY detail_pesanan.id`, [req.params.id]);
    const [pembayaran] = await database_1.db.query("SELECT * FROM pembayaran WHERE id_pesanan = ?", [req.params.id]);
    const [pengiriman] = await database_1.db.query("SELECT * FROM pengiriman WHERE id_pesanan = ?", [req.params.id]);
    res.json({
        ...rows[0],
        items,
        pembayaran: pembayaran[0] || null,
        pengiriman: pengiriman[0] || null
    });
}
async function updateStatusPesanan(req, res) {
    const { status } = req.body;
    const statusValid = ["pending", "diproses", "selesai", "dibatalkan"];
    if (!statusValid.includes(status)) {
        return res.status(400).json({ message: "Status pesanan tidak valid" });
    }
    const [result] = await database_1.db.query("UPDATE pesanan SET status = ? WHERE id = ?", [status, req.params.id]);
    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Pesanan tidak ditemukan" });
    }
    res.json({ message: "Status pesanan berhasil diubah" });
}
