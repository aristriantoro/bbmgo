import Link from "next/link";
import { Fuel } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  dark?: boolean;
  subtitle?: string;
  className?: string;
}

export function BrandLogo({
  href = "/",
  dark = false,
  subtitle = "Informasi SPBU Pertamina",
  className,
}: BrandLogoProps) {
  const content = (
    <div className={cn("group inline-flex items-center gap-3", className)}>
      <div className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-[#ED1C24] via-[#0054A6] to-[#00A651] p-[2px] shadow-md transition-transform group-hover:scale-105">
        <div
          className={cn(
            "flex h-full w-full items-center justify-center rounded-[10px]",
            dark ? "bg-[#0B132B]" : "bg-white"
          )}
        >
          <Fuel className="h-5 w-5 text-[#ED1C24]" />
        </div>
      </div>

      <div className="leading-tight text-left">
        <div
          className={cn(
            "font-display text-xl font-extrabold tracking-tight leading-none",
            dark ? "text-white" : "text-[#0B132B]"
          )}
        >
          BBM<span className="text-[#ED1C24]">GO</span>
        </div>
        {subtitle && (
          <p
            className={cn(
              "mt-0.5 hidden text-[11px] font-medium sm:block",
              dark ? "text-slate-400" : "text-slate-500"
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );

  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
