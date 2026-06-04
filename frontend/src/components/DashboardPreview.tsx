import { images } from "@/lib/assets";

const PREVIEW_STATS = [
  { label: "Total Units", value: "128", sub: "+12 this month", accent: "from-primary-500/10 to-white" },
  { label: "Active", value: "94", sub: "Operational", accent: "from-green-500/10 to-white" },
  { label: "Pending", value: "17", sub: "Inspections due", accent: "from-amber-500/10 to-white" },
];

const PREVIEW_ROWS = [
  { name: "FE-2024-001", status: "Active", statusClass: "bg-green-50 text-green-700 ring-green-600/10" },
  { name: "FE-2024-002", status: "Pending", statusClass: "bg-amber-50 text-amber-700 ring-amber-600/10" },
  { name: "FE-2024-003", status: "Active", statusClass: "bg-green-50 text-green-700 ring-green-600/10" },
];

const NAV_ITEMS = [
  { label: "Dashboard", active: true },
  { label: "Extinguishers", active: false },
  { label: "Inspections", active: false },
  { label: "Reports", active: false },
];

function MockDashboard({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-xl border border-border/80 bg-white overflow-hidden shadow-2xl">
      <div className="flex items-center gap-2.5 border-b border-border bg-gradient-to-r from-muted/80 to-white px-4 py-2.5">
        <div className="flex gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto rounded-md border border-border bg-white px-3 py-0.5 text-[10px] text-muted-foreground">
          fsm.tzw.ltd/dashboard
        </div>
      </div>

      <div className={compact ? "flex min-h-[260px] select-none" : "flex min-h-[300px] select-none"}>
        <aside className={compact ? "hidden sm:block w-32 shrink-0 border-r border-border bg-[#f8f9fc] p-3" : "w-44 shrink-0 border-r border-border bg-[#f8f9fc] p-3.5 sm:w-48"}>
          <div className="mb-4 flex items-center gap-2 px-0.5">
            <img src={images.extinguisher} alt="" className="h-7 w-7 rounded-md object-cover ring-1 ring-primary-200" />
            <span className="text-xs font-semibold">FSM</span>
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <div
                key={item.label}
                className={`rounded-lg px-2.5 py-2 text-[11px] font-medium ${
                  item.active ? "bg-primary-600 text-white" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </div>
            ))}
          </nav>
        </aside>

        <div className="flex-1 p-4 space-y-4 bg-[#fafbfc] overflow-hidden">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Dashboard</p>
              <p className="text-[10px] text-muted-foreground">Welcome back, Alex</p>
            </div>
            <div className="rounded-lg bg-primary-600 px-3 py-1.5 text-[10px] font-semibold text-white">Register Unit</div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PREVIEW_STATS.map((s) => (
              <div key={s.label} className={`rounded-xl border border-border bg-gradient-to-br ${s.accent} p-2.5`}>
                <p className="text-[8px] font-bold text-muted-foreground uppercase tracking-wide">{s.label}</p>
                <p className="mt-0.5 text-lg font-bold tabular-nums">{s.value}</p>
                <p className="text-[9px] text-primary-600 font-medium">{s.sub}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-white overflow-hidden">
            <div className="grid grid-cols-2 gap-2 border-b border-border bg-muted/50 px-3 py-2 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              <span>Serial</span>
              <span className="text-right">Status</span>
            </div>
            {PREVIEW_ROWS.slice(0, compact ? 2 : 3).map((row) => (
              <div key={row.name} className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-border last:border-0 text-[10px]">
                <span className="font-medium truncate">{row.name}</span>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-medium ring-1 ring-inset ${row.statusClass}`}>{row.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TiltedScreen({
  children,
  className,
  tilt,
}: {
  children: React.ReactNode;
  className?: string;
  tilt: string;
}) {
  return (
    <div className={className} style={{ transform: tilt, transformStyle: "preserve-3d" }}>
      {children}
    </div>
  );
}

export default function DashboardPreview() {
  return (
    <div className="relative mt-12 sm:mt-14 mx-auto w-full max-w-6xl px-2 sm:px-0 animate-fade-in-up opacity-0 stagger-2 [animation-fill-mode:forwards]">
      <div className="pointer-events-none absolute inset-x-[5%] top-[15%] h-[65%] rounded-full bg-primary-400/30 blur-[100px]" />
      <div className="pointer-events-none absolute inset-x-[20%] bottom-[0%] h-[40%] rounded-full bg-primary-600/15 blur-[80px]" />

      <div
        className="relative flex items-center justify-center min-h-[400px] sm:min-h-[480px] lg:min-h-[520px]"
        style={{ perspective: "1400px" }}
      >
        <TiltedScreen
          className="absolute left-[-2%] sm:left-[2%] top-[6%] w-[58%] sm:w-[48%] max-w-md z-10"
          tilt="rotateY(14deg) rotateX(5deg) rotateZ(-4deg)"
        >
          <div className="rounded-2xl border border-white/70 bg-white/50 p-2 shadow-xl shadow-primary-900/15 backdrop-blur-sm">
            <MockDashboard compact />
          </div>
        </TiltedScreen>

        <TiltedScreen
          className="relative w-[78%] sm:w-[62%] lg:w-[58%] max-w-2xl z-20 ml-auto mr-[-2%] sm:mr-[2%]"
          tilt="rotateY(-12deg) rotateX(3deg) rotateZ(3deg)"
        >
          <div className="rounded-2xl border border-white/90 bg-white/75 p-2.5 shadow-2xl shadow-primary-900/25 backdrop-blur-md ring-1 ring-primary-200/40">
            <MockDashboard />
          </div>
        </TiltedScreen>
      </div>
    </div>
  );
}
