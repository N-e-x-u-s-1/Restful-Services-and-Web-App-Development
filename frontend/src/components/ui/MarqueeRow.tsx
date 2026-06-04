import { cn } from "@/lib/utils";
import { Children, isValidElement, useState } from "react";

interface MarqueeRowProps {
  children: React.ReactNode;
  className?: string;
  /** Higher = slower scroll (seconds per full loop) */
  duration?: number;
  pauseOnHover?: boolean;
}

export default function MarqueeRow({
  children,
  className,
  duration = 60,
  pauseOnHover = true,
}: MarqueeRowProps) {
  const [paused, setPaused] = useState(false);
  const items = Children.toArray(children).filter(isValidElement);

  return (
    <div
      className={cn("marquee-mask relative w-full overflow-hidden py-3", className)}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
    >
      <div
        className="marquee-track"
        style={{
          animationDuration: `${duration}s`,
          animationPlayState: paused ? "paused" : "running",
        }}
      >
        <div className="marquee-track-group">{items}</div>
        <div className="marquee-track-group" aria-hidden>
          {items}
        </div>
      </div>
    </div>
  );
}
