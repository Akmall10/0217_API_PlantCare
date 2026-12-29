# 0217_API_PlantCare — Backend REST API PlantCare

Repositori backend proyek akhir mata kuliah **Pengembangan Aplikasi Mobile (PAM) 2026 — Universitas Muhammadiyah Yogyakarta**, dikembangkan berdasarkan **Software Requirement Specification (SRS) PlantCare v1.1**.

Repositori ini berisi REST API yang melayani aplikasi Android **PlantCare**. Kode aplikasi Android berada di repositori terpisah: [`0217_PlantCare`](https://github.com/Akmall10/0217_PlantCare). Riwayat commit backend dipertahankan dari repositori tersebut.

PlantCare membantu pengguna mencatat koleksi tanaman hias, menjadwalkan perawatan berulang, serta mendokumentasikan perkembangan tanaman melalui jurnal pertumbuhan bergambar.

> **Cakupan Minggu Ini:** Fokus pengerjaan minggu ini adalah pemisahan backend menjadi repositori mandiri, penyesuaian konfigurasi PostgreSQL cloud (SSL diatur lewat `DATABASE_SSL`), serta penyusunan dokumentasi instalasi dan endpoint agar sesuai SRS PlantCare v1.1.

## Arsitektur & Teknologi

| Komponen | Teknologi | Status |
| --- | --- | --- |
| Backend REST API | Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, `pg`, `cors`, `dotenv` | Selesai (Minggu 1) |
| Basis Data | PostgreSQL cloud (Supabase / Neon) dengan relasi Foreign Key & `ON DELETE CASCADE` | Selesai (Minggu 1); konfigurasi cloud diperbarui (Minggu 4) |
| Repositori Mandiri | Pemisahan folder `backend/` dengan riwayat commit utuh | Selesai (Minggu 4) |
| Aplikasi Android (klien) | Kotlin, Jetpack Compose, MVVM, Retrofit | Repositori [`0217_PlantCare`](https://github.com/Akmall10/0217_PlantCare) |

## Struktur Direktori

```text
0217_API_PlantCare/
├── .gitignore
├── .env.example
├── README.md
├── package.json
├── package-lock.json
├── server.js                        # Titik masuk Express, health check, handler 404 dan error global
├── scripts/
│   └── verify-backend.js            # Verifikasi skema, route, dan utilitas
└── src/
    ├── db.js                        # Koneksi pool PostgreSQL (SSL via DATABASE_SSL)
    ├── schema.sql                   # Skema tabel sesuai ERD SRS
    ├── seed.js                      # Seeding skema, admin awal, dan data master
    ├── controllers/
    │   ├── authController.js
    │   ├── jadwalController.js
    │   ├── jenisPerawatanController.js
    │   ├── jurnalController.js
    │   ├── kategoriController.js
    │   └── tanamanController.js
    ├── middleware/
    │   └── auth.js                  # authenticateToken, requireAdmin
    ├── routes/
    │   ├── authRoutes.js
    │   ├── jadwalRoutes.js
    │   ├── jenisPerawatanRoutes.js
    │   ├── jurnalRoutes.js
    │   ├── kategoriRoutes.js
    │   └── tanamanRoutes.js
    └── utils/
        └── helpers.js               # Helper tanggal WIB dan guard admin hanya-baca
```

## Skema Basis Data PostgreSQL

Skema didefinisikan pada `src/schema.sql` mengikuti ERD dan Kamus Data SRS PlantCare v1.1 (Lampiran B.2 & B.3):

- `users` — akun pengguna dengan `role` (`admin` / `user`) dan `password_hash` (bcrypt).
- `refresh_tokens` — penyimpanan refresh token berumur 7 hari dengan status `revoked` (`ON DELETE CASCADE` ke `users`).
- `kategori` — master kategori tanaman dengan `kebutuhan_cahaya` (`rendah`, `sedang`, `tinggi`).
- `jenis_perawatan` — master jenis perawatan (contoh: Menyiram, Memupuk, Memangkas, Mengganti Media Tanam).
- `tanaman` — koleksi tanaman milik pengguna (`user_id` `ON DELETE CASCADE`, `kategori_id` `ON DELETE RESTRICT`).
- `jadwal_perawatan` — aturan perawatan berulang per tanaman (`tanaman_id` `ON DELETE CASCADE`, `jenis_perawatan_id` `ON DELETE RESTRICT`).
- `jurnal_pertumbuhan` — catatan pertumbuhan dan `foto_path` per tanaman (`tanaman_id` `ON DELETE CASCADE`).

## Panduan Instalasi & Menjalankan Backend

1. **Prasyarat:** Node.js versi LTS (disarankan v18+) dan database PostgreSQL cloud (Supabase atau Neon) sesuai SRS. Salin connection string dari dashboard penyedia.
2. **Instalasi Dependensi:**
   ```bash
   npm install
   ```
3. **Konfigurasi Variabel Lingkungan:** Salin `.env.example` menjadi `.env` lalu sesuaikan nilainya:
   ```env
   PORT=5000
   NODE_ENV=development
   DATABASE_URL=postgresql://user:password@host:5432/dbname
   DATABASE_SSL=true
   JWT_SECRET=ganti_dengan_kunci_rahasia_access_token
   JWT_REFRESH_SECRET=ganti_dengan_kunci_rahasia_refresh_token
   ```
   `DATABASE_SSL=true` mengaktifkan SSL yang diwajibkan database cloud; isi `false` untuk PostgreSQL lokal. Berkas `.env` tidak boleh di-commit.
4. **Inisialisasi Skema, Seeding, dan Menjalankan Server:**
   ```bash
   npm run seed     # Membuat tabel, akun admin awal, dan data master (juga otomatis berjalan saat server start)
   npm start        # Menjalankan server standar
   npm run dev      # Menjalankan server mode pengembangan (auto-reload)
   npm run verify   # Verifikasi struktur skema, route, dan utilitas backend
   ```

- **Akun admin awal (`AUTH-08`):** `admin@plantcare.com` (role `admin`). Akun dari layar Register selalu berperan `user`.
- **Data master awal (`JNS-06`):** Jenis Perawatan (Menyiram, Memupuk, Memangkas, Mengganti Media Tanam) & Kategori Awal (Tanaman Hias Daun, Tanaman Hias Bunga).
- **Pemeriksaan cepat:** `GET /api/health`.
- **Emulator Android:** aplikasi mengakses backend lokal melalui `http://10.0.2.2:5000/`.

## Dokumentasi Endpoint REST API

Seluruh endpoint mengembalikan format respons JSON seragam (SRS Bagian 4.4):

```json
{
  "success": true,
  "message": "Deskripsi hasil operasi",
  "data": {}
}
```

Endpoint terlindungi mewajibkan header `Authorization: Bearer <access_token>`.

| Method | Endpoint | Deskripsi | Hak Akses | ID SRS |
| --- | --- | --- | --- | --- |
| `GET` | `/` | Status ringkas layanan API | Publik | - |
| `GET` | `/api/health` | Pemeriksaan kesehatan layanan backend | Publik | - |
| `POST` | `/api/auth/register` | Registrasi akun baru (otomatis peran user, password di-hash bcrypt) | Publik | AUTH-01..AUTH-03, AUTH-08 |
| `POST` | `/api/auth/login` | Login dan penerbitan `accessToken` (15m) & `refreshToken` (7d) | Publik | AUTH-04, ROL-01 |
| `POST` | `/api/auth/refresh` | Memperbarui `accessToken` memakai `refreshToken` aktif | Publik | AUTH-06 |
| `POST` | `/api/auth/logout` | Mencabut `refreshToken` (`revoked = TRUE`) di database | Login | AUTH-07 |
| `GET` | `/api/kategori?search=` | Daftar dan pencarian kategori case-insensitive terurut nama | Login | KAT-02, KAT-05 |
| `POST` | `/api/kategori` | Tambah kategori baru (validasi nama unik maks. 50 karakter & cahaya) | Admin | KAT-01, KAT-06, ROL-04 |
| `PUT` | `/api/kategori/:id` | Ubah data kategori | Admin | KAT-03, KAT-06, ROL-04 |
| `DELETE` | `/api/kategori/:id` | Hapus kategori (menolak 409 bila masih dipakai tanaman) | Admin | KAT-04, KAT-06, ROL-04 |
| `GET` | `/api/jenis-perawatan?search=` | Daftar dan pencarian jenis perawatan | Login | JNS-02, JNS-05 |
| `POST` | `/api/jenis-perawatan` | Tambah master jenis perawatan | Admin | JNS-01, ROL-04 |
| `PUT` | `/api/jenis-perawatan/:id` | Ubah master jenis perawatan | Admin | JNS-03, ROL-04 |
| `DELETE` | `/api/jenis-perawatan/:id` | Hapus jenis perawatan (menolak 409 bila masih dipakai jadwal) | Admin | JNS-04, ROL-04 |
| `GET` | `/api/tanaman?search=&kategori_id=` | Daftar tanaman milik user (atau seluruh tanaman mode baca untuk admin) | Login | TAN-02, TAN-06, ROL-04 |
| `GET` | `/api/tanaman/:id` | Detail tanaman lengkap beserta daftar jadwal dan jurnal terkait | Login (Pemilik / Admin) | TAN-03, TAN-07 |
| `POST` | `/api/tanaman` | Tambah tanaman baru (validasi tanggal tanam WIB & jumlah >= 1) | User | TAN-01, ROL-03 |
| `PUT` | `/api/tanaman/:id` | Ubah data tanaman milik sendiri | User (Pemilik) | TAN-04, TAN-07 |
| `DELETE` | `/api/tanaman/:id` | Hapus tanaman beserta jadwal & jurnal terkait secara CASCADE | User (Pemilik) | TAN-05, TAN-07 |
| `GET` | `/api/jadwal?search=&status=` | Daftar jadwal perawatan terurut `tanggal_berikutnya ASC` | Login | JDW-02, JDW-03, JDW-07 |
| `POST` | `/api/jadwal` | Tambah jadwal perawatan baru untuk tanaman milik sendiri | User | JDW-01, ROL-03 |
| `PUT` | `/api/jadwal/:id` | Ubah jadwal perawatan milik sendiri | User (Pemilik) | JDW-05, ROL-03 |
| `DELETE` | `/api/jadwal/:id` | Hapus jadwal perawatan milik sendiri | User (Pemilik) | JDW-06, ROL-03 |
| `PATCH` | `/api/jadwal/:id/selesai` | Tandai selesai dan hitung ulang `tanggal_berikutnya` (hari ini WIB + `interval_hari`) | User (Pemilik) | JDW-04, ROL-03 |
| `GET` | `/api/jurnal?tanaman_id=&search=&kondisi=` | Daftar entri jurnal pertumbuhan terurut dari tanggal terbaru | Login | JRN-02, JRN-03, JRN-06 |
| `POST` | `/api/jurnal` | Tambah entri jurnal pertumbuhan (validasi nilai non-negatif & tanggal WIB) | User | JRN-01, ROL-03 |
| `PUT` | `/api/jurnal/:id` | Ubah entri jurnal termasuk pembaruan/penghapusan `foto_path` | User (Pemilik) | JRN-04, ROL-03 |
| `DELETE` | `/api/jurnal/:id` | Hapus entri jurnal milik sendiri | User (Pemilik) | JRN-05, ROL-03 |

Kode status HTTP yang digunakan: `200`, `201`, `400` (validasi), `401` (belum login / token tidak valid), `403` (tidak berhak / pelanggaran peran & kepemilikan), `404` (tidak ditemukan), `409` (konflik data / relasi aktif), dan `500` (kesalahan server).

## Progress Mingguan

Berikut adalah linimasa pengembangan backend PlantCare berdasarkan riwayat git commit (tanggal sesuai commit di repositori ini):

### 📅 Minggu 1 (7 Des 2026 - 13 Des 2026) — Backend REST API, Skema Database PostgreSQL, dan Seeding

Seluruh commit backend awal dibuat pada 13 Des 2026.

- **Konfigurasi Fondasi Server Express (`c195c81`, `7ee0097`, `160d7cd`, `74f5e84`, `b1b36a1`):** inisialisasi `package.json` dan `package-lock.json`, templat `.env.example`, kerangka `server.js` dengan CORS dan JSON parser, endpoint `/api/health`, serta handler 404 dan error global.
- **Skema Basis Data PostgreSQL & Seeding Awal (`7c31474`, `f149814`, `85b3c75`, `17f6684`, `2326dd0`, `f7513b4`, `456fbcb`, `8e39eb2`):** modul koneksi `db.js`, skema tabel `users`, `refresh_tokens`, `kategori`, `jenis_perawatan`, `tanaman`, `jadwal_perawatan`, `jurnal_pertumbuhan`, serta seeding akun admin (`AUTH-08`) dan data master awal (`JNS-06`).
- **Middleware Autentikasi, Otorisasi & Utilitas WIB (`f805d46`, `2105ab6`, `2ce72c8`):** `authenticateToken`, `requireAdmin`, guard admin hanya-baca, dan helper zona waktu WIB.
- **Implementasi Endpoint CRUD & Relasi Bisnis (`7b71be6`..`6a56558`):** modul Auth (`AUTH-01..08`), Kategori (`KAT-01..06`), Jenis Perawatan (`JNS-01..06`), Tanaman (`TAN-01..07`), Jadwal Perawatan (`JDW-01..07`), dan Jurnal Pertumbuhan (`JRN-01..06`), lengkap dengan routing dan proteksi relasi 409.
- **Verifikasi Otomatis (`f8164d9`):** skrip `verify-backend.js` untuk memeriksa skema SQL, registrasi route, dan utilitas.

### 📅 Minggu 2 dan 3 (14 Des 2026 - 27 Des 2026) — Fokus pada Aplikasi Android

Tidak ada perubahan kode pada backend. Pengerjaan difokuskan pada aplikasi Android yang memakai API ini (lihat repositori [`0217_PlantCare`](https://github.com/Akmall10/0217_PlantCare)).

### 📅 Minggu 4 (28 Des 2026 - 3 Jan 2027) — Pemisahan Repositori Backend dan Konfigurasi Database Cloud

- **Repositori backend mandiri:** folder `backend/` dipisahkan dari repositori aplikasi menjadi `0217_API_PlantCare` dengan seluruh riwayat commit tetap utuh.
- **Konfigurasi SSL database cloud (`cc35005`):** SSL kini diatur lewat variabel `DATABASE_SSL`, sehingga PostgreSQL cloud (Supabase/Neon) dapat dipakai tanpa mengubah `NODE_ENV`. Bila tidak diisi, perilaku sebelumnya (SSL aktif saat `NODE_ENV=production`) tetap berlaku.
- **Dokumentasi dan konfigurasi repositori (`809fb24`, `aa5db89`):** README disusun ulang berisi arsitektur, struktur direktori, skema basis data, panduan instalasi, dokumentasi endpoint, progres mingguan, dan status fitur. Berkas `.gitignore` memastikan `.env` dan `node_modules` tidak ikut ter-commit.

## Status Fitur Backend (SRS PlantCare v1.1)

| Fitur SRS | ID Kebutuhan | Backend REST API & DB | Catatan |
| --- | --- | --- | --- |
| 3.1 Autentikasi Pengguna | `AUTH-01..AUTH-08` | Selesai | Register (peran selalu user), login, JWT 15 menit, refresh 7 hari, logout mencabut token, bcrypt, dan seed admin. |
| 3.2 Manajemen Kategori Tanaman | `KAT-01..KAT-06` | Selesai | CRUDS penuh, pencarian case-insensitive, proteksi 409 bila dipakai tanaman, dan guard admin 403. |
| 3.3 Manajemen Tanaman | `TAN-01..TAN-07` | Selesai | CRUDS penuh, filter kategori, detail beserta jadwal dan jurnal, validasi kepemilikan 403, cascade delete, admin hanya-baca. |
| 3.4 Manajemen Jenis Perawatan | `JNS-01..JNS-06` | Selesai | CRUDS penuh, proteksi 409 bila dipakai jadwal, dan seeding 4 jenis perawatan wajib. |
| 3.5 Manajemen Jadwal Perawatan | `JDW-01..JDW-07` | Selesai | CRUDS penuh, urutan `tanggal_berikutnya ASC`, filter status, dan tandai selesai dengan kalkulasi interval WIB. |
| 3.6 Manajemen Jurnal Pertumbuhan | `JRN-01..JRN-06` | Selesai | CRUDS penuh, filter kondisi dan tanaman, pencarian catatan, serta kolom `foto_path`. |
| 3.7 Otorisasi Berbasis Peran | `ROL-01..ROL-04` | Selesai | Klaim role pada JWT, `requireAdmin`, guard admin hanya-baca, dan pemeriksaan `user_id`. |
| 3.8 Penyimpanan File Lokal | `FIL-01..FIL-05` | `foto_path` tersimpan | Berkas foto disimpan di penyimpanan lokal perangkat oleh aplikasi Android; backend hanya menyimpan path. |
