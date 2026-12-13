-- =====================================================================
-- BBMGO - Master Produk BBM Pertamina
-- =====================================================================
-- Hanya produk resmi Pertamina yang didukung: Pertalite, Pertamax, Solar.
-- Ini adalah data master, bukan data stok SPBU.
-- =====================================================================

INSERT INTO public.fuel_types (id, code, name, provider, description)
VALUES
  (1, 'pertalite', 'Pertalite', 'Pertamina', 'Bahan bakar bensin RON 90 dari Pertamina.'),
  (2, 'pertamax', 'Pertamax', 'Pertamina', 'Bahan bakar bensin RON 92 berkualitas tinggi dari Pertamina.'),
  (3, 'solar', 'Solar', 'Pertamina', 'Bahan bakar diesel / Biosolar dari Pertamina.')
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  provider = EXCLUDED.provider,
  description = EXCLUDED.description;

SELECT setval(
  pg_get_serial_sequence('public.fuel_types', 'id'),
  COALESCE((SELECT MAX(id) FROM public.fuel_types), 1),
  TRUE
);
