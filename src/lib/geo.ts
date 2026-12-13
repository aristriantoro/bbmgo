import type { RecommendedSpbu, SpbuWithDetails } from "@/types/database";

export const SERVICE_AREA_LABEL = "Area Layanan: Kota Bandar Lampung, Lampung";

export const DEFAULT_MAP_CENTER: [number, number] = [-5.420, 105.262];
export const DEFAULT_MAP_ZOOM = 12;

/**
 * Batas administratif Kota Bandar Lampung (koordinat [lat, lng])
 * mencakup 20 kecamatan dari Rajabasa/Tanjung Senang di utara hingga
 * Teluk Betung Timur/Panjang di selatan, serta Kemiling di barat hingga Sukabumi di timur.
 */
export const BANDAR_LAMPUNG_POLYGON: [number, number][] = [
  [-5.355, 105.215],
  [-5.338, 105.245],
  [-5.338, 105.285],
  [-5.345, 105.325],
  [-5.375, 105.338],
  [-5.415, 105.345],
  [-5.465, 105.348],
  [-5.518, 105.335],
  [-5.505, 105.318],
  [-5.465, 105.285],
  [-5.475, 105.255],
  [-5.498, 105.218],
  [-5.455, 105.195],
  [-5.415, 105.178],
  [-5.378, 105.182],
];

export const BANDAR_LAMPUNG_BOUNDS: [[number, number], [number, number]] = [
  [-5.528, 105.168],
  [-5.328, 105.358],
];

/**
 * Memeriksa apakah koordinat (lat, lng) berada di dalam batas administratif Kota Bandar Lampung
 * menggunakan algoritma ray-casting point-in-polygon.
 */
export function isWithinBandarLampung(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  let inside = false;
  const poly = BANDAR_LAMPUNG_POLYGON;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [yi, xi] = poly[i];
    const [yj, xj] = poly[j];
    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

const NON_SPBU_PATTERN =
  /eceran|pertamini|pom\s*(bensin\s*)?mini|kios\s*bensin|pertashop|\bakr\b/i;

/**
 * Memastikan entitas adalah SPBU resmi, bukan pom mini, pertamini, kios bensin, atau bensin eceran.
 */
export function isOfficialSpbuName(name: string | null | undefined): boolean {
  if (!name) return false;
  return !NON_SPBU_PATTERN.test(name);
}

export function isValidBandarLampungSpbu(spbu: {
  name?: string | null;
  latitude: number;
  longitude: number;
}): boolean {
  return isOfficialSpbuName(spbu.name) && isWithinBandarLampung(spbu.latitude, spbu.longitude);
}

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
    .filter(
      (s) =>
        s.is_active &&
        s.operational_status !== "tutup_sementara" &&
        isValidBandarLampungSpbu(s)
    )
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
