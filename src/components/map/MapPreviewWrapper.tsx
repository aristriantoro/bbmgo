"use client";

import dynamic from "next/dynamic";
import type { SpbuWithDetails } from "@/types/database";

const SpbuMapDynamic = dynamic(
  () => import("@/components/map/SpbuMap").then((m) => m.SpbuMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
        Memuat peta interaktif OpenStreetMap...
      </div>
    ),
  }
);

export function MapPreviewWrapper({
  spbus,
  heightClass = "h-[420px]",
}: {
  spbus: SpbuWithDetails[];
  heightClass?: string;
}) {
  return <SpbuMapDynamic spbus={spbus} heightClass={heightClass} />;
}
