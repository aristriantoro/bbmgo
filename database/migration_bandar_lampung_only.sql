-- =====================================================================
-- BBMGO - Pembatasan Wilayah Khusus Kota Bandar Lampung
-- =====================================================================
-- Jalankan file ini di Supabase SQL Editor.
-- Migration ini AMAN: TIDAK menghapus data SPBU lama.
-- SPBU di luar batas administratif Kota Bandar Lampung dinonaktifkan
-- (is_active = FALSE) agar tidak tampil di aplikasi, sedangkan SPBU di dalam
-- Kota Bandar Lampung dipastikan aktif dan terstandarisasi wilayahnya.
-- =====================================================================

BEGIN;

-- 1. Fungsi validasi batas administratif Kota Bandar Lampung (Point-in-Polygon)
CREATE OR REPLACE FUNCTION public.is_within_bandar_lampung(lat DOUBLE PRECISION, lng DOUBLE PRECISION)
RETURNS BOOLEAN
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  poly_lat DOUBLE PRECISION[] := ARRAY[
    -5.355, -5.338, -5.338, -5.345, -5.375, -5.415, -5.465, -5.518,
    -5.505, -5.465, -5.475, -5.498, -5.455, -5.415, -5.378
  ];
  poly_lng DOUBLE PRECISION[] := ARRAY[
    105.215, 105.245, 105.285, 105.325, 105.338, 105.345, 105.348, 105.335,
    105.318, 105.285, 105.255, 105.218, 105.195, 105.178, 105.182
  ];
  n INTEGER := 15;
  i INTEGER;
  j INTEGER := 15;
  inside BOOLEAN := FALSE;
  yi DOUBLE PRECISION;
  xi DOUBLE PRECISION;
  yj DOUBLE PRECISION;
  xj DOUBLE PRECISION;
BEGIN
  IF lat IS NULL OR lng IS NULL THEN
    RETURN FALSE;
  END IF;

  FOR i IN 1..n LOOP
    yi := poly_lat[i];
    xi := poly_lng[i];
    yj := poly_lat[j];
    xj := poly_lng[j];

    IF ((yi > lat) <> (yj > lat)) AND
       (lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi) THEN
      inside := NOT inside;
    END IF;

    j := i;
  END LOOP;

  RETURN inside;
END;
$$;

-- 2. Nonaktifkan (tanpa menghapus) seluruh SPBU yang berada di luar batas Kota Bandar Lampung
--    atau yang merupakan pom mini / pertamini / kios bensin / bensin eceran / non-Pertamina
UPDATE public.spbu
SET
  is_active = FALSE,
  updated_at = NOW()
WHERE NOT public.is_within_bandar_lampung(latitude, longitude)
   OR name ~* '(eceran|pertamini|pom\s*(bensin\s*)?mini|kios\s*bensin|pertashop|\bakr\b)';

-- 3. Pastikan SPBU resmi di dalam batas Kota Bandar Lampung aktif & terstandarisasi
UPDATE public.spbu
SET
  city = 'Bandar Lampung',
  province = 'Lampung',
  is_active = TRUE,
  updated_at = NOW()
WHERE public.is_within_bandar_lampung(latitude, longitude)
  AND name !~* '(eceran|pertamini|pom\s*(bensin\s*)?mini|kios\s*bensin|pertashop|\bakr\b)';

-- 4. Bersihkan penugasan petugas untuk SPBU yang nonaktif (luar wilayah / non-SPBU)
DELETE FROM public.petugas_spbu_assignments
WHERE spbu_id IN (
  SELECT id FROM public.spbu
  WHERE is_active = FALSE
);

COMMIT;
