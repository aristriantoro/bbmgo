"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AdminChartsProps {
  queueData: { name: string; count: number; color: string }[];
  fuelData: { name: string; tersedia: number; terbatas: number; habis: number }[];
}

export function AdminCharts({ queueData, fuelData }: AdminChartsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Distribusi Kondisi Antrean SPBU</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={queueData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {queueData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="-mt-4 flex flex-wrap justify-center gap-4 text-xs">
            {queueData.map((q) => (
              <span key={q.name} className="flex items-center gap-1.5 text-slate-600">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: q.color }}
                />
                {q.name}: <strong>{q.count}</strong>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ketersediaan BBM Pertamina per Produk</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fuelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#142B45" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} />
              <Tooltip />
              <Bar dataKey="tersedia" name="Tersedia" fill="#00A859" radius={[4, 4, 0, 0]} />
              <Bar dataKey="terbatas" name="Terbatas" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="habis" name="Habis" fill="#E31E24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
