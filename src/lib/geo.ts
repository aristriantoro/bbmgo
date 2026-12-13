import type { RecommendedSpbu, SpbuWithDetails } from "@/types/database";

export const DEFAULT_MAP_CENTER: [number, number] = [-5.4295, 105.261];
export const DEFAULT_MAP_ZOOM = 12;

// Titik pusat wilayah Bandar Lampung untuk fallback rekomendasi tanpa GPS
export const REGION_CENTERS: Record<string, [number, number]> = {
  "Tanjung Karang Pusat": [-5.421, 105.262],
  "Teluk Betung Selatan": [-5.45, 105.265],
  Kedaton: [-5.3985, 105.25],
  Rajabasa: [-5.365, 105.23],
  Sukarame: [-5.37, 105.3],
  "Way Halim": [-5.39, 105.297],
  Panjang: [-5.47, 105.315],
  Kemiling: [-5.395, 105.2],
  "Tanjung Senang": [-5.36, 105.315],
  Sukabumi: [-5.41, 105.31],
};

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

const REC_WEIGHT_DISTANCE = 0.45;
const REC_WEIGHT_QUEUE = 0.35;
const REC_WEIGHT_FUEL = 0.2;

const QUEUE_SCORE: Record<string, number> = {
  sepi: 0,
  sedang: 0.5,
  padat: 1,
  belum_diketahui: 0.75,
};

const FUEL_SCORE: Record<string, number> = {
  tersedia: 0,
  terbatas: 0.5,
  habis: 1,
  belum_diketahui: 0.85,
};

/**
 * Menghitung rekomendasi SPBU berdasarkan jarak, kondisi antrean, dan ketersediaan BBM.
 * PENTING: Tidak menganggap stok tersedia jika status masih 'belum_diketahui' atau 'habis'.
 */
export function computeRecommendations(
  spbus: SpbuWithDetails[],
  originLat: number,
  originLng: number,
  fuelCode: string,
  limit = 6
): RecommendedSpbu[] {
  const withDistance = spbus
    .filter((s) => s.is_active && s.operational_status !== "tutup_sementara")
    .map((s) => {
      const distance_km = haversineKm(originLat, originLng, s.latitude, s.longitude);
      const targetFuel = s.fuels.find((f) => f.fuel_code === fuelCode);
      return { spbu: s, distance_km, targetFuel };
    });

  // Hanya SPBU dengan BBM pilihan berstatus tersedia atau terbatas yang menjadi kandidat utama
  const verifiedCandidates = withDistance.filter(
    (item) =>
      item.targetFuel &&
      (item.targetFuel.status === "tersedia" || item.targetFuel.status === "terbatas")
  );

  if (verifiedCandidates.length === 0) {
    return [];
  }

  const maxDist = Math.max(
    ...verifiedCandidates.map((c) => c.distance_km),
    0.1
  );

  const scored: RecommendedSpbu[] = verifiedCandidates.map(
    ({ spbu, distance_km, targetFuel }) => {
      const distNorm = distance_km / maxDist;
      const qScore = QUEUE_SCORE[spbu.queue_status] ?? 0.75;
      const fScore = FUEL_SCORE[targetFuel?.status ?? "belum_diketahui"] ?? 0.85;

      const score =
        Math.round(
          (REC_WEIGHT_DISTANCE * distNorm +
            REC_WEIGHT_QUEUE * qScore +
            REC_WEIGHT_FUEL * fScore) *
            1000
        ) / 1000;

      const reasons: string[] = [];
      reasons.push(`Jarak ${distance_km.toFixed(2)} km dari lokasi Anda`);
      if (targetFuel?.status === "tersedia") {
        reasons.push(`${targetFuel.fuel_name} terverifikasi tersedia`);
      } else if (targetFuel?.status === "terbatas") {
        reasons.push(`${targetFuel.fuel_name} tersedia terbatas`);
      }
      if (spbu.queue_status === "sepi") {
        reasons.push("Antrean terpantau sepi");
      } else if (spbu.queue_status === "sedang") {
        reasons.push("Antrean sedang");
      } else if (spbu.queue_status === "padat") {
        reasons.push("Antrean padat");
      } else {
        reasons.push("Kondisi antrean belum diketahui");
      }
      if (spbu.operator_verified) {
        reasons.push("Terverifikasi Pertamina");
      }

      return {
        ...spbu,
        distance_km,
        score,
        reasons,
      };
    }
  );

  scored.sort((a, b) => a.score - b.score || a.distance_km - b.distance_km);
  return scored.slice(0, Math.min(Math.max(limit, 1), 12));
}
