import { Link } from "react-router-dom";
import { images } from "@/lib/assets";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  to?: string;
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

const SIZES = {
  sm: { box: "h-7 w-7", img: "h-5 w-5", text: "text-sm" },
  md: { box: "h-8 w-8", img: "h-6 w-6", text: "text-[15px]" },
  lg: { box: "h-10 w-10", img: "h-7 w-7", text: "text-lg" },
};

export default function BrandLogo({ to = "/", className, showText = true, size = "md" }: BrandLogoProps) {
  const s = SIZES[size];
  if (to) {
    return (
      <Link to={to} className={cn("group flex items-center gap-2.5 transition-opacity hover:opacity-90", className)}>
        <div className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-600 ring-2 ring-primary-100 transition-all duration-300 group-hover:ring-primary-300 group-hover:shadow-glow-sm group-hover:scale-105", s.box)}>
          <img src={images.extinguisher} alt="" className={cn("object-cover transition-transform duration-300 group-hover:scale-110", s.img)} />
        </div>
        {showText && <span className={cn("font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary-700", s.text)}>FSM</span>}
      </Link>
    );
  }

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-600 ring-2 ring-primary-100", s.box)}>
        <img src={images.extinguisher} alt="" className={cn("object-cover", s.img)} />
      </div>
      {showText && <span className={cn("font-semibold tracking-tight text-foreground", s.text)}>FSM</span>}
    </div>
  );
}
