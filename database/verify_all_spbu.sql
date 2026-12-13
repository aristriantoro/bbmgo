-- =====================================================================
-- BBMGO - Verifikasi Seluruh Data SPBU
-- =====================================================================
-- Jalankan file ini di Supabase SQL Editor untuk menandai seluruh SPBU
-- yang ada sebagai operator Pertamina terverifikasi dan operasional.
-- =====================================================================

BEGIN;

UPDATE public.spbu
SET
  operator_verified = TRUE,
  operator_name = COALESCE(NULLIF(TRIM(operator_name), ''), 'Pertamina'),
  operational_status = CASE
    WHEN operational_status = 'belum_diketahui' THEN 'operasional'
    ELSE operational_status
  END,
  updated_at = NOW();

COMMIT;
