import { Request, Response } from "express";
import { db } from "../config/database";
import { isForeignKeyConstraintError } from "../utils/databaseErrors";

export async function getCategories(_req: Request, res: Response) {
  const [rows] = await db.query("SELECT * FROM kategori ORDER BY id DESC");
  res.json(rows);
}

export async function createCategory(req: Request, res: Response) {
  const namaKategori = req.body.nama_kategori ?? req.body.nama;

  if (typeof namaKategori !== "string" || !namaKategori.trim()) {
    return res.status(400).json({ message: "Nama kategori wajib diisi" });
  }

  await db.query(
    "INSERT INTO kategori (nama_kategori) VALUES (?)",
    [namaKategori.trim()]
  );
  res.status(201).json({ message: "Kategori berhasil ditambahkan" });
}

export async function updateCategory(req: Request, res: Response) {
  const namaKategori = req.body.nama_kategori ?? req.body.nama;

  if (typeof namaKategori !== "string" || !namaKategori.trim()) {
    return res.status(400).json({ message: "Nama kategori wajib diisi" });
  }

  const [result]: any = await db.query(
    "UPDATE kategori SET nama_kategori = ? WHERE id = ?",
    [namaKategori.trim(), req.params.id]
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Kategori tidak ditemukan" });
  }

  res.json({ message: "Kategori berhasil diubah" });
}

export async function deleteCategory(req: Request, res: Response) {
  try {
    const [result]: any = await db.query(
      "DELETE FROM kategori WHERE id = ?", [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Kategori tidak ditemukan" });
    }

    res.json({ message: "Kategori berhasil dihapus" });
  } catch (error) {
    if (isForeignKeyConstraintError(error)) {
      return res.status(400).json({ message: "Kategori masih digunakan produk" });
    }

    throw error;
  }
}