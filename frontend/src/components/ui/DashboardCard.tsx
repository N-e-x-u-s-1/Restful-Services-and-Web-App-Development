import { cn } from "@/lib/utils";

export function DashboardCard({
  children,
  className,
  hover = false,
  delay,
  glow = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  delay?: number;
  glow?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border/70 bg-white/90 backdrop-blur-sm shadow-sm",
        hover && "transition-all duration-300 ease-out hover:shadow-lg hover:border-primary-200/50 hover:-translate-y-1 hover:shadow-primary-900/5",
        glow && "hover:shadow-glow-sm",
        className
      )}
      style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent,
  delay,
}: {
  label: string;
  value: string;
  hint: string;
  accent: "primary" | "green" | "amber" | "red" | "blue";
  delay?: number;
}) {
  const accents = {
    primary: { bg: "from-primary-500/12 via-primary-50/50 to-white", text: "text-primary-700", ring: "ring-primary-500/10" },
    green: { bg: "from-green-500/12 via-green-50/50 to-white", text: "text-green-700", ring: "ring-green-500/10" },
    amber: { bg: "from-amber-500/12 via-amber-50/50 to-white", text: "text-amber-700", ring: "ring-amber-500/10" },
    red: { bg: "from-red-500/12 via-red-50/50 to-white", text: "text-red-700", ring: "ring-red-500/10" },
    blue: { bg: "from-blue-500/12 via-blue-50/50 to-white", text: "text-blue-700", ring: "ring-blue-500/10" },
  };
  const a = accents[accent];

  return (
    <DashboardCard
      hover
      glow
      delay={delay}
      className={cn(
        "p-5 animate-fade-in-up opacity-0 [animation-fill-mode:forwards] bg-gradient-to-br ring-1",
        a.bg,
        a.ring
      )}
    >
      <p className={cn("text-xs font-bold uppercase tracking-wider", a.text)}>{label}</p>
      <p className="mt-2 text-3xl font-bold text-foreground tabular-nums tracking-tight">{value}</p>
      <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
    </DashboardCard>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border/60 bg-gradient-to-r from-muted/30 to-transparent">
      <div>
        <h3 className="text-sm font-semibold text-foreground tracking-tight">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
