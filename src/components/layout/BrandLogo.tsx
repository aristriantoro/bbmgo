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
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/images/logo-hd.svg"
        alt="Logo BBMGO"
        width={40}
        height={40}
        className="h-10 w-10 shrink-0 object-contain"
        priority
      />

      <div className="leading-tight">
        <span
          className={cn(
            "text-lg font-extrabold tracking-tight",
            dark ? "text-white" : "text-[#142B45]"
          )}
        >
          BBM<span className="text-[#E31E24]">GO</span>
        </span>
        {subtitle && (
          <p
            className={cn(
              "hidden text-[10px] font-medium sm:block",
              dark ? "text-slate-300" : "text-slate-500"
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
