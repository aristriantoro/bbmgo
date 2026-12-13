# Database BBMGO (Supabase PostgreSQL)

Folder ini berisi skema, migrasi akun pengguna lama, data master BBM Pertamina, data SPBU nyata, dan skrip pembersihan data operasional dummy.

## Daftar File

1. `schema.sql` — Skema lengkap 9 tabel PostgreSQL, indeks, trigger `updated_at`, dan kebijakan Row Level Security (RLS).
2. `migration_users.sql` — Mempertahankan seluruh akun pengguna & admin dari database lama (`bbmgo_db.sql`) beserta ID, email, nomor telepon, `password_hash` (`$2y$` bcrypt), role, dan status aktif.
3. `seed_fuel_types.sql` — Master produk resmi Pertamina: **Pertalite**, **Pertamax**, dan **Solar**.
4. `seed_spbu.sql` — **197 data SPBU** di Provinsi Lampung (187 lokasi nyata hasil pengambilan dari **OpenStreetMap Overpass API** + 10 data awal dari database lama `bbmgo_db.sql`), lengkap dengan deduplikasi koordinat (<60m) dan penandaan jujur `operator_verified` (92 terverifikasi Pertamina, 105 belum terverifikasi).
5. `clean_operational_data.sql` — Mengosongkan laporan, verifikasi laporan, riwayat antrean dummy, dan log aktivitas contoh, serta mereset status antrean & BBM menjadi `belum_diketahui` tanpa menghapus akun pengguna maupun data SPBU nyata.

## Urutan Eksekusi di Supabase SQL Editor

1. **Backup terlebih dahulu** (jika sudah ada data di database lama atau Supabase):
   - Dari MySQL/MariaDB lama: `mysqldump -u root bbmgo_db > backup_bbmgo_lama.sql`
   - Dari Supabase: gunakan menu **Database → Backups** atau `pg_dump "$DATABASE_URL" > backup_supabase.sql`.
2. Jalankan `schema.sql`.
3. Jalankan `migration_users.sql`.
4. Jalankan `seed_fuel_types.sql`.
5. Jalankan `seed_spbu.sql` (aman dijalankan ulang / idempotent).
6. Jalankan `clean_operational_data.sql` bila ingin memastikan seluruh data operasional contoh kosong.

## Storage Bucket untuk Foto Laporan

Buat bucket bernama `report-photos` di **Supabase → Storage**:
- Set **Private** (akses foto diverifikasi lewat server API `/api/reports/[id]/photo` hanya untuk pemilik laporan & admin).
- Batas ukuran file disarankan: `2 MB` (`image/jpeg`, `image/png`, `image/webp`).
