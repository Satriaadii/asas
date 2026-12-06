import { Request, Response } from "express";
import { Readable } from "stream";
import { db } from "../config/database";
import cloudinary from "../config/cloudinary";

function uploadToCloudinary(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "bahamas/produk", resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary tidak mengembalikan hasil upload"));
        resolve(result.secure_url);
      }
    );

    Readable.from(buffer).pipe(stream);
  });
}

export async function getProducts(_req: Request, res: Response) {
  const [rows] = await db.query(
    `SELECT produk.*, kategori.nama_kategori
     FROM produk
     LEFT JOIN kategori ON produk.id_kategori = kategori.id
     ORDER BY produk.id DESC`
  );

  res.json(rows);
}

export async function getProductById(req: Request, res: Response) {
  const [rows]: any = await db.query(
    `SELECT produk.*, kategori.nama_kategori
     FROM produk
     LEFT JOIN kategori ON produk.id_kategori = kategori.id
     WHERE produk.id = ?`,
    [req.params.id]
  );

  if (rows.length === 0) {
    return res.status(404).json({ message: "Produk tidak ditemukan" });
  }

  res.json(rows[0]);
}

export async function createProduct(req: Request, res: Response) {
  try {
    const { nama_produk, id_kategori, merek, harga, stok, deskripsi } = req.body;

    if (!nama_produk || !id_kategori || !harga || stok === undefined) {
      return res.status(400).json({ message: "Data produk wajib diisi" });
    }

    if (Number(harga) <= 0 || Number(stok) < 0) {
      return res.status(400).json({ message: "Harga atau stok tidak valid" });
    }

    let gambar = null;

    if (req.file) {
      gambar = await uploadToCloudinary(req.file.buffer);
    }

    await db.query(
      `INSERT INTO produk
       (nama_produk, id_kategori, merek, harga, stok, deskripsi, gambar)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nama_produk, id_kategori, merek || null, harga, stok, deskripsi || "", gambar]
    );

    res.status(201).json({ message: "Produk berhasil ditambahkan" });
  } catch (error) {
    console.error("Gagal menambahkan produk:", error);
    res.status(500).json({ message: "Gagal menambahkan produk atau upload gambar" });
  }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const { nama_produk, id_kategori, merek, harga, stok, deskripsi } = req.body;

    if (!nama_produk || !id_kategori || !harga || stok === undefined) {
      return res.status(400).json({ message: "Data produk belum lengkap" });
    }

    if (Number(harga) <= 0 || Number(stok) < 0) {
      return res.status(400).json({ message: "Harga atau stok tidak valid" });
    }

    const [oldRows]: any = await db.query(
      "SELECT gambar FROM produk WHERE id = ?", [req.params.id]
    );

    if (oldRows.length === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    let gambar = oldRows[0].gambar;

    if (req.file) {
      gambar = await uploadToCloudinary(req.file.buffer);
    }

    await db.query(
      `UPDATE produk SET nama_produk=?, id_kategori=?, merek=?, harga=?, stok=?,
       deskripsi=?, gambar=? WHERE id=?`,
      [nama_produk, id_kategori, merek || null, harga, stok, deskripsi || "", gambar, req.params.id]
    );

    res.json({ message: "Produk berhasil diubah", gambar });
  } catch (error) {
    console.error("Gagal mengubah produk:", error);
    res.status(500).json({ message: "Gagal mengubah produk atau upload gambar" });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  try {
    const [result]: any = await db.query(
      "DELETE FROM produk WHERE id = ?", [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Produk tidak ditemukan" });
    }

    res.json({ message: "Produk berhasil dihapus" });
  } catch (error) {
    res.status(400).json({ message: "Produk tidak bisa dihapus karena sudah ada di transaksi" });
  }
}