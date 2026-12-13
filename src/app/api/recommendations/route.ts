import { NextRequest, NextResponse } from "next/server";
import { computeRecommendations, REGION_CENTERS } from "@/lib/geo";
import { getAllSpbusWithDetails } from "@/lib/queries";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const fuel = searchParams.get("fuel") || "pertalite";
    if (!["pertalite", "pertamax", "solar"].includes(fuel)) {
      return NextResponse.json(
        { ok: false, error: "Produk BBM harus Pertalite, Pertamax, atau Solar." },
        { status: 400 }
      );
    }

    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    const region = searchParams.get("region");
    const limit = Number(searchParams.get("limit") || "6");

    let originLat: number | null = null;
    let originLng: number | null = null;

    if (latParam && lngParam) {
      const lat = Number(latParam);
      const lng = Number(lngParam);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        originLat = lat;
        originLng = lng;
      }
    } else if (region && region in REGION_CENTERS) {
      [originLat, originLng] = REGION_CENTERS[region];
    }

    if (originLat === null || originLng === null) {
      return NextResponse.json(
        { ok: false, error: "Sertakan koordinat (lat & lng) atau pilih wilayah kecamatan." },
        { status: 400 }
      );
    }

    const spbus = await getAllSpbusWithDetails();
    const recommendations = computeRecommendations(
      spbus,
      originLat,
      originLng,
      fuel,
      limit
    );

    return NextResponse.json({
      ok: true,
      count: recommendations.length,
      origin: { lat: originLat, lng: originLng, region: region || null },
      fuel,
      data: recommendations,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal menghitung rekomendasi SPBU." },
      { status: 500 }
    );
  }
}
