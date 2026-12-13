import Image from "next/image";
import Link from "next/link";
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
      <Image
        src="/images/logo-hd.svg"
        alt="Logo BBMGO"
        width={42}
        height={42}
        className="h-10 w-10 shrink-0 object-contain drop-shadow-sm transition-transform group-hover:scale-105"
        priority
      />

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
