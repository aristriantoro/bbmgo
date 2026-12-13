import { z } from "zod";
import { isOfficialSpbuName, isWithinBandarLampung } from "@/lib/geo";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z.string().trim().email("Format email tidak valid").max(150),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Nomor telepon tidak valid")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(100, "Password maksimal 100 karakter"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,20}$/, "Nomor telepon tidak valid")
    .optional()
    .or(z.literal("")),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi"),
  newPassword: z.string().min(8, "Password baru minimal 8 karakter").max(100),
});

export const spbuSchema = z
  .object({
    code: z.string().trim().min(2, "Kode SPBU wajib diisi").max(40),
    name: z.string().trim().min(3, "Nama SPBU wajib diisi").max(150),
    address: z.string().trim().min(5, "Alamat wajib diisi").max(255),
    province: z.string().trim().min(2, "Provinsi wajib diisi").max(80).default("Lampung"),
    city: z.string().trim().min(2, "Kota/Kabupaten wajib diisi").max(80).default("Bandar Lampung"),
    district: z.string().trim().min(2, "Kecamatan wajib diisi").max(80),
    latitude: z.coerce.number().min(-11).max(6),
    longitude: z.coerce.number().min(95).max(141),
    operator_name: z.string().trim().max(100).optional().nullable(),
    operator_verified: z.boolean().default(false),
    operational_status: z
      .enum(["operasional", "tutup_sementara", "belum_diketahui"])
      .default("belum_diketahui"),
    is_active: z.boolean().default(true),
  })
  .refine((data) => isOfficialSpbuName(data.name), {
    message: "Hanya data SPBU resmi yang diperbolehkan (bukan pom mini atau eceran).",
    path: ["name"],
  })
  .refine((data) => isWithinBandarLampung(data.latitude, data.longitude), {
    message: "Lokasi SPBU harus berada di wilayah Kota Bandar Lampung.",
    path: ["latitude"],
  });

export const queueUpdateSchema = z.object({
  spbu_id: z.coerce.number().int().positive(),
  status: z.enum(["sepi", "sedang", "padat", "belum_diketahui"]),
});

export const fuelUpdateSchema = z.object({
  spbu_id: z.coerce.number().int().positive(),
  fuels: z
    .array(
      z.object({
        fuel_type_id: z.coerce.number().int().positive(),
        status: z.enum(["tersedia", "terbatas", "habis", "belum_diketahui"]),
      })
    )
    .min(1),
});

export const createReportSchema = z.object({
  spbu_id: z.coerce.number().int().positive("Pilih SPBU terlebih dahulu"),
  fuel_type_id: z.coerce.number().int().positive().optional().nullable(),
  report_type: z.enum([
    "antrean_panjang",
    "bbm_habis",
    "bbm_tersedia",
    "kemacetan",
    "lainnya",
  ]),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi laporan minimal 10 karakter")
    .max(1000, "Deskripsi maksimal 1000 karakter"),
});

export const verifyReportSchema = z.object({
  decision: z.enum(["diverifikasi", "ditolak"]),
  note: z.string().trim().max(500).optional().nullable(),
  apply_to_spbu: z.boolean().default(false),
});

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid").max(150),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z.string().min(8, "Password minimal 8 karakter").max(100),
  role: z.enum(["admin", "petugas", "user"]).default("user"),
});

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(100).optional(),
  email: z.string().trim().email("Format email tidak valid").max(150).optional(),
  phone: z.string().trim().max(20).optional().nullable().or(z.literal("")),
  is_active: z.boolean().optional(),
  role: z.enum(["admin", "petugas", "user"]).optional(),
  reset_password: z.string().min(8, "Password minimal 8 karakter").max(100).optional(),
});

export const petugasAssignmentSchema = z.object({
  spbu_ids: z.array(z.coerce.number().int().positive()),
});
