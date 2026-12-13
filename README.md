# BBMGO — Informasi SPBU, Antrean & Ketersediaan BBM Pertamina

BBMGO (*Bahan Bakar Minyak Go*) versi 2.0 adalah hasil perombakan dan pembangunan ulang total menggunakan **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Leaflet + OpenStreetMap**, dan **Supabase PostgreSQL**, siap di-deploy ke **Vercel**.

## Teknologi Utama

- **Frontend & Backend:** Next.js 14 (App Router), TypeScript, React 18, Tailwind CSS, Lucide Icons, Framer Motion, Sonner
- **Database & Storage:** Supabase PostgreSQL + Supabase Storage (`report-photos`)
- **Autentikasi & Keamanan:** Server-side JWT (`jose`) HTTP-only cookie, `bcryptjs` (kompatibel dengan hash `$2y$` dari database PHP lama), validasi Zod, Role-Based Access Control (`admin` / `user`), rate limiting autentikasi, dan Row Level Security (RLS)
- **Peta & Rekomendasi:** Leaflet + OpenStreetMap, Geolocation API, algoritma skoring Haversine (jarak 45%, antrean 35%, ketersediaan BBM 20%)
- **Grafik Admin:** Recharts

## Fitur Utama

- **Publik:** Beranda dengan statistik langsung dari database, Peta SPBU interaktif (pencarian, filter provinsi/kota/antrean/BBM Pertamina, lokasi saya, navigasi Google Maps), Rekomendasi SPBU alternatif beserta alasan, Detail SPBU, Tentang Kami.
- **Pengguna:** Registrasi, Login (termasuk akun lama), Dashboard ringkasan, Buat Laporan kondisi SPBU + unggah foto bukti, Riwayat Laporan, Profil & Ubah Password.
- **Administrator:** Dashboard statistik & grafik Recharts, Manajemen SPBU (CRUD + pemilih koordinat peta + penanda verifikasi Pertamina), Manajemen Antrean, Manajemen BBM Pertamina (Pertalite, Pertamax, Solar), Manajemen & Verifikasi Laporan (opsi terapkan langsung ke status SPBU), Manajemen Pengguna, Riwayat Antrean, dan Pengaturan.

## Menjalankan Secara Lokal

1. **Instal dependensi:**
   ```bash
   npm install
   ```
2. **Salin konfigurasi environment:**
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, dan `AUTH_SESSION_SECRET` (minimal 32 karakter acak).
3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Setup Database Supabase & Migrasi Data Lama

Lihat panduan lengkap di [database/README.md](./database/README.md). Urutan eksekusi di **Supabase SQL Editor**:

1. `database/schema.sql` — Membuat 9 tabel, indeks, trigger `updated_at`, dan kebijakan RLS.
2. `database/migration_users.sql` — Mempertahankan seluruh akun pengguna dan admin lama beserta `password_hash` aslinya.
3. `database/seed_fuel_types.sql` — Mengisi master 3 produk resmi Pertamina (`Pertalite`, `Pertamax`, `Solar`).
4. `database/seed_spbu.sql` — Mengisi 197 data SPBU nyata di Lampung (187 dari OpenStreetMap Overpass API + 10 dari database lama, sudah dideduplikasi).
5. `database/clean_operational_data.sql` — Memastikan laporan, verifikasi, dan riwayat antrean contoh kosong.
6. Buat bucket **Private** bernama `report-photos` di **Supabase → Storage**.

## Deployment ke Vercel

1. Push repository ini ke **GitHub**.
2. Impor project di **Vercel** (`New Project`).
3. Tambahkan seluruh Environment Variables dari `.env.example` di **Vercel → Settings → Environment Variables**.
4. Klik **Deploy**. Vercel akan menjalankan `npm run build` dan menayangkan aplikasi secara serverless.

## Verifikasi & Pengujian

```bash
npm run typecheck
npm run lint
npm run build
```
