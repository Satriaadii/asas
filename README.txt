BACKEND BAHAMAS - TYPESCRIPT + EXPRESS + MYSQL + CLOUDINARY

STRUKTUR FOLDER

backend/
  src/
    config/
      database.ts
      cloudinary.ts
    controllers/
      authController.ts
      categoryController.ts
      productController.ts
      orderController.ts
    middleware/
      authMiddleware.ts
      uploadMiddleware.ts
    routes/
      authRoutes.ts
      categoryRoutes.ts
      productRoutes.ts
      orderRoutes.ts
    app.ts
  .env
  package.json
  tsconfig.json

CARA MENJALANKAN

1. Buat database db_supermarket menggunakan file SQL BAHAMAS.
2. Buka folder backend di terminal.
3. Jalankan npm install.
4. Salin .env.example menjadi .env.
5. Isi pengaturan MySQL di .env.
   Gunakan hostname, port, username, password, dan schema yang sama dengan MySQL Workbench.
   Jika server MySQL menggunakan port khusus, atur DB_PORT (contoh: DB_PORT=18011).
6. Buat akun Cloudinary di https://cloudinary.com.
7. Isi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET dari dashboard Cloudinary.
8. Jalankan npm run dev.

DEPLOY KE VERCEL

1. Atur Root Directory ke folder yang berisi package.json backend ini.
2. Tambahkan DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET,
   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di
   Project Settings > Environment Variables.
3. Pastikan database mengizinkan koneksi dari deployment Vercel.
4. Deploy ulang setelah mengubah Root Directory atau environment variables.
5. Buka /health. Status 200 menandakan koneksi database berhasil; status 503
   menandakan konfigurasi atau koneksi database perlu diperiksa.

ENDPOINT API

GET /health (cek koneksi database)

AUTH
POST /api/auth/register
POST /api/auth/login

KATEGORI
GET /api/kategori
POST /api/kategori (admin)
PUT /api/kategori/:id (admin)
DELETE /api/kategori/:id (admin)

PRODUK
GET /api/produk
GET /api/produk/:id
POST /api/produk (admin, multipart/form-data)
PUT /api/produk/:id (admin, multipart/form-data)
DELETE /api/produk/:id (admin)

PESANAN
POST /api/pesanan (login)
GET /api/pesanan (login)
PUT /api/pesanan/:id/status (admin)

UPLOAD CLOUDINARY
Nama field file adalah "gambar".
Jenis file: JPG, PNG, WEBP.
Ukuran maksimal: 2 MB.
URL gambar dari Cloudinary disimpan pada kolom produk.gambar.

CATATAN
- Semua file backend menggunakan TypeScript (.ts).
- Routes dan controllers dipisahkan.
- Register otomatis membuat role user.
- Untuk membuat admin, register akun dahulu lalu jalankan:
  UPDATE users SET role = 'admin' WHERE email = 'email_admin_kamu';
- Jangan bagikan isi file .env karena berisi secret dan API key.
- Flutter harus menggunakan alamat IP komputer jika dijalankan di HP fisik.
