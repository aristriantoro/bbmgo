import type { Metadata } from "next";
import { Toaster } from "sonner";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BBMGO — Informasi SPBU, Antrean & Ketersediaan BBM Pertamina",
    template: "%s | BBMGO",
  },
  description:
    "Temukan lokasi SPBU nyata, pantau kondisi antrean, dan lihat informasi ketersediaan BBM Pertamina (Pertalite, Pertamax, Solar) dalam satu platform.",
  icons: {
    icon: "/images/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#F5F7FA] font-sans text-[#142B45] antialiased selection:bg-[#00529C]/15 selection:text-[#00529C]">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
