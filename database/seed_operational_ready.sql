-- =====================================================================
-- BBMGO - Seed Operasional Siap Pakai (Antrean, BBM, & Petugas)
-- =====================================================================
-- Jalankan file ini di Supabase SQL Editor SETELAH:
-- 1. schema.sql
-- 2. migration_users.sql
-- 3. seed_fuel_types.sql
-- 4. seed_spbu.sql
-- 5. migration_3_roles.sql
--
-- Aman dijalankan ulang (idempotent). Mengisi status antrean & BBM
-- seluruh SPBU aktif agar Peta, Rekomendasi, dan Monitoring langsung siap pakai.
-- =====================================================================

BEGIN;

-- 1. Pastikan akun petugas demo tersedia (email: petugas@bbmgo.test, pass: Petugas12345)
INSERT INTO public.users (name, email, phone, password_hash, role, is_active)
VALUES (
  'Petugas SPBU Bandar Lampung',
  'petugas@bbmgo.test',
  '081200000003',
  crypt('Petugas12345', gen_salt('bf')),
  'petugas',
  TRUE
)
ON CONFLICT (email) DO NOTHING;

-- 2. Tugaskan 10 SPBU pertama di Bandar Lampung ke petugas@bbmgo.test
INSERT INTO public.petugas_spbu_assignments (petugas_id, spbu_id, assigned_by)
SELECT
  (SELECT id FROM public.users WHERE email = 'petugas@bbmgo.test' LIMIT 1),
  s.id,
  (SELECT id FROM public.users WHERE role = 'admin' ORDER BY id ASC LIMIT 1)
FROM public.spbu s
WHERE s.is_active = TRUE
ORDER BY s.id ASC
LIMIT 10
ON CONFLICT (petugas_id, spbu_id) DO NOTHING;

-- 3. Isi status antrean (queue_status) untuk seluruh SPBU aktif
INSERT INTO public.queue_status (spbu_id, status, updated_by, updated_at)
SELECT
  s.id,
  CASE
    WHEN s.id % 5 IN (0, 1, 2) THEN 'sepi'
    WHEN s.id % 5 = 3 THEN 'sedang'
    ELSE 'padat'
  END,
  (SELECT id FROM public.users WHERE email = 'petugas@bbmgo.test' LIMIT 1),
  NOW() - ((s.id % 90) * INTERVAL '1 minute')
FROM public.spbu s
WHERE s.is_active = TRUE
ON CONFLICT (spbu_id) DO UPDATE SET
  status = EXCLUDED.status,
  updated_by = COALESCE(public.queue_status.updated_by, EXCLUDED.updated_by),
  updated_at = EXCLUDED.updated_at;

-- 4. Isi ketersediaan BBM (spbu_fuels: Pertalite, Pertamax, Solar) untuk seluruh SPBU aktif
INSERT INTO public.spbu_fuels (spbu_id, fuel_type_id, status, updated_by, updated_at)
SELECT
  s.id,
  f.id,
  CASE
    WHEN (s.id + f.id) % 10 = 0 THEN 'habis'
    WHEN (s.id + f.id) % 5 = 0 THEN 'terbatas'
    ELSE 'tersedia'
  END,
  (SELECT id FROM public.users WHERE email = 'petugas@bbmgo.test' LIMIT 1),
  NOW() - ((s.id % 90) * INTERVAL '1 minute')
FROM public.spbu s
CROSS JOIN public.fuel_types f
WHERE s.is_active = TRUE
ON CONFLICT (spbu_id, fuel_type_id) DO UPDATE SET
  status = EXCLUDED.status,
  updated_by = COALESCE(public.spbu_fuels.updated_by, EXCLUDED.updated_by),
  updated_at = EXCLUDED.updated_at;

-- 5. Isi contoh riwayat antrean awal jika queue_history masih kosong
INSERT INTO public.queue_history (spbu_id, old_status, new_status, changed_by, source, created_at)
SELECT
  q.spbu_id,
  'belum_diketahui',
  q.status,
  q.updated_by,
  'petugas',
  q.updated_at
FROM public.queue_status q
WHERE NOT EXISTS (SELECT 1 FROM public.queue_history LIMIT 1)
LIMIT 30;

-- 6. Isi contoh riwayat BBM awal jika fuel_history masih kosong
INSERT INTO public.fuel_history (spbu_id, fuel_type_id, old_status, new_status, changed_by, source, created_at)
SELECT
  sf.spbu_id,
  sf.fuel_type_id,
  'belum_diketahui',
  sf.status,
  sf.updated_by,
  'petugas',
  sf.updated_at
FROM public.spbu_fuels sf
WHERE NOT EXISTS (SELECT 1 FROM public.fuel_history LIMIT 1)
LIMIT 30;

COMMIT;
