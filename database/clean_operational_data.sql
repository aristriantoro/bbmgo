-- =====================================================================
-- BBMGO - Pembersihan Data Operasional Dummy
-- =====================================================================
-- Mengosongkan seluruh laporan, verifikasi laporan, riwayat antrean
-- dummy, dan log aktivitas contoh, serta mereset status antrean dan
-- ketersediaan BBM yang belum terverifikasi menjadi 'belum_diketahui'.
--
-- PENTING: Akun pengguna (users) dan data SPBU nyata (spbu) TIDAK dihapus.
-- =====================================================================

BEGIN;

DELETE FROM public.report_verifications;
DELETE FROM public.reports;
DELETE FROM public.queue_history;
DELETE FROM public.activity_logs;

-- Pastikan seluruh SPBU memiliki baris queue_status = 'belum_diketahui'
-- tanpa data antrean dummy
UPDATE public.queue_status
SET status = 'belum_diketahui', updated_by = NULL;

-- Pastikan seluruh status BBM belum terverifikasi ditandai 'belum_diketahui'
UPDATE public.spbu_fuels
SET status = 'belum_diketahui', updated_by = NULL;

COMMIT;
