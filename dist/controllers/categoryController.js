"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategories = getCategories;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const database_1 = require("../config/database");
const databaseErrors_1 = require("../utils/databaseErrors");
async function getCategories(_req, res) {
    const [rows] = await database_1.db.query("SELECT * FROM kategori ORDER BY id DESC");
    res.json(rows);
}
async function createCategory(req, res) {
    const namaKategori = req.body.nama_kategori ?? req.body.nama;
    if (typeof namaKategori !== "string" || !namaKategori.trim()) {
        return res.status(400).json({ message: "Nama kategori wajib diisi" });
    }
    await database_1.db.query("INSERT INTO kategori (nama_kategori) VALUES (?)", [namaKategori.trim()]);
    res.status(201).json({ message: "Kategori berhasil ditambahkan" });
}
async function updateCategory(req, res) {
    const namaKategori = req.body.nama_kategori ?? req.body.nama;
    if (typeof namaKategori !== "string" || !namaKategori.trim()) {
        return res.status(400).json({ message: "Nama kategori wajib diisi" });
    }
    const [result] = await database_1.db.query("UPDATE kategori SET nama_kategori = ? WHERE id = ?", [namaKategori.trim(), req.params.id]);
    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Kategori tidak ditemukan" });
    }
    res.json({ message: "Kategori berhasil diubah" });
}
async function deleteCategory(req, res) {
    try {
        const [result] = await database_1.db.query("DELETE FROM kategori WHERE id = ?", [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Kategori tidak ditemukan" });
        }
        res.json({ message: "Kategori berhasil dihapus" });
    }
    catch (error) {
        if ((0, databaseErrors_1.isForeignKeyConstraintError)(error)) {
            return res.status(400).json({ message: "Kategori masih digunakan produk" });
        }
        throw error;
    }
}
