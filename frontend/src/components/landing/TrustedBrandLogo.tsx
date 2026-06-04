import { cn } from "@/lib/utils";

export interface TrustedBrand {
  name: string;
  tagline: string;
  /** Tailwind gradient classes for the icon tile */
  gradient: string;
  /** Monogram letters */
  monogram: string;
  logo?: string;
}

export function TrustedBrandLogo({ brand, className }: { brand: TrustedBrand; className?: string }) {
  return (
    <div
      className={cn(
        "marquee-card marquee-card-sm group flex h-[72px] items-center gap-3 px-4",
        className
      )}
    >
      {brand.logo ? (
        <img
          src={brand.logo}
          alt={brand.name}
          className="h-10 w-10 shrink-0 rounded-xl object-contain"
        />
      ) : (
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-105",
            brand.gradient
          )}
        >
          {brand.monogram}
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-foreground group-hover:text-primary-700 transition-colors">
          {brand.name}
        </p>
        <p className="truncate text-[10px] text-muted-foreground uppercase tracking-wider">{brand.tagline}</p>
      </div>
    </div>
  );
}
