"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Save, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import type { FuelStatusType, FuelTypeRecord, SpbuWithDetails } from "@/types/database";

export function FuelManagerClient({
  initialSpbus,
  fuelTypes,
}: {
  initialSpbus: SpbuWithDetails[];
  fuelTypes: FuelTypeRecord[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [fuelMap, setFuelMap] = useState<Record<number, Record<number, FuelStatusType>>>(() => {
    const out: Record<number, Record<number, FuelStatusType>> = {};
    for (const s of initialSpbus) {
      out[s.id] = {};
      for (const ft of fuelTypes) {
        const found = s.fuels.find((f) => f.fuel_type_id === ft.id);
        out[s.id][ft.id] = found?.status ?? "belum_diketahui";
      }
    }
    return out;
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialSpbus.filter((s) =>
      q
        ? s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q)
        : true
    );
  }, [initialSpbus, search]);

  async function handleSave(spbuId: number) {
    setSavingId(spbuId);
    try {
      const fuels = fuelTypes.map((ft) => ({
        fuel_type_id: ft.id,
        status: fuelMap[spbuId]?.[ft.id] ?? "belum_diketahui",
      }));
      const res = await fetch("/api/fuels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spbu_id: spbuId, fuels }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menyimpan status BBM.");
        return;
      }
      toast.success("Ketersediaan BBM Pertamina berhasil diperbarui.");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">
          Manajemen BBM Pertamina
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Perbarui status ketersediaan Pertalite, Pertamax, dan Solar untuk setiap SPBU.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau kode SPBU..."
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">SPBU</th>
                {fuelTypes.map((ft) => (
                  <th key={ft.id} className="px-4 py-3">
                    {ft.name}
                  </th>
                ))}
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.slice(0, 50).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#142B45]">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.code}</p>
                  </td>
                  {fuelTypes.map((ft) => (
                    <td key={ft.id} className="px-4 py-3">
                      <Select
                        value={fuelMap[s.id]?.[ft.id] ?? "belum_diketahui"}
                        onChange={(e) =>
                          setFuelMap((prev) => ({
                            ...prev,
                            [s.id]: {
                              ...prev[s.id],
                              [ft.id]: e.target.value as FuelStatusType,
                            },
                          }))
                        }
                        className="h-9 w-36 text-xs"
                      >
                        <option value="tersedia">Tersedia</option>
                        <option value="terbatas">Terbatas</option>
                        <option value="habis">Habis</option>
                        <option value="belum_diketahui">Belum diketahui</option>
                      </Select>
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      disabled={savingId === s.id}
                      onClick={() => handleSave(s.id)}
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingId === s.id ? "..." : "Simpan"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
