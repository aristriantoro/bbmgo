-- =====================================================================
-- BBMGO - Migrasi Akun Pengguna Lama ke Supabase PostgreSQL
-- =====================================================================
-- Mempertahankan seluruh akun dari database lama (bbmgo_db.sql)
-- beserta ID, nama, email, nomor telepon, password_hash ($2y$ bcrypt),
-- role, dan status aktif tanpa mereset password.
-- Aman dijalankan berulang (idempotent via ON CONFLICT DO NOTHING).
-- =====================================================================

INSERT INTO public.users (id, name, email, phone, password_hash, role, is_active)
VALUES
  (1, 'Administrator BBMGO', 'admin@bbmgo.test', '081200000001', '$2y$10$VldUW1O1In6g2uPE/Jag3.Jy9dPJI3Wj7yAkxJSETmQ6fHuQfd0OG', 'admin', TRUE),
  (2, 'Pengguna BBMGO', 'user@bbmgo.test', '081200000002', '$2y$10$7fmfk02VOFTnFyDKwyNMcOxWj/V4B9IekvBvTdtRdtWYTXXz0Ls.i', 'user', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Sinkronkan sequence ID agar pendaftaran pengguna baru tidak bentrok
SELECT setval(
  pg_get_serial_sequence('public.users', 'id'),
  COALESCE((SELECT MAX(id) FROM public.users), 1),
  TRUE
);
