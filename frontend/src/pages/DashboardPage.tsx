import { useEffect, useMemo, useState } from "react";

import { Link } from "react-router-dom";

import api from "@/lib/api";

import { getSessionUser } from "@/lib/auth-session";

import { getPermissions } from "@/lib/permissions";

import { images } from "@/lib/assets";

import RoleBadge from "@/components/RoleBadge";

import PageShell from "@/components/ui/PageShell";

import { CardHeader, DashboardCard, StatCard } from "@/components/ui/DashboardCard";

import type { FireExtinguisher } from "@/lib/fsm-types";

import { InspectionBarChart, StatusPieChart, TypeBarChart } from "@/components/charts/DashboardCharts";

import type { NotificationItem } from "@/components/NotificationBell";



const STATUS_STYLES: Record<string, string> = {

  Active: "bg-green-50 text-green-700 ring-green-600/10",

  "Pending Inspection": "bg-amber-50 text-amber-700 ring-amber-600/10",

  "Under Maintenance": "bg-blue-50 text-blue-700 ring-blue-600/10",

  Expired: "bg-red-50 text-red-700 ring-red-600/10",

  Decommissioned: "bg-slate-100 text-slate-600 ring-slate-600/10",

};



const ACTIVITY_COLORS: Record<string, string> = {

  inspection: "bg-amber-50 text-amber-700",

  success: "bg-green-50 text-green-700",

  info: "bg-blue-50 text-blue-700",

  warning: "bg-amber-50 text-amber-700",

  error: "bg-red-50 text-red-700",

};



function getGreeting(): string {

  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";

  if (hour < 17) return "Good afternoon";

  return "Good evening";

}



interface DashboardData {

  inventory: { total: number; byStatus: { status: string; count: number }[] };

  inspectionsByStatus: { status: string; count: number }[];

  expiredExtinguishers: number;

  maintenanceLogs: number;

}



export default function DashboardPage() {

  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);

  const [dash, setDash] = useState<DashboardData | null>(null);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [inspectionStats, setInspectionStats] = useState<{ pending?: number; completed?: number; overdue?: number } | null>(null);

  const [userName, setUserName] = useState("there");



  const user = getSessionUser();

  const perms = getPermissions(user);



  useEffect(() => {

    if (user?.name) setUserName(user.name.split(" ")[0]);

    api.get<FireExtinguisher[]>("/api/extinguishers").then((r) => setExtinguishers(r.data)).catch(() => {});

    api.get<DashboardData>("/api/reports/dashboard").then((r) => setDash(r.data)).catch(() => {});

    if (perms.canViewReports) {

      api.get("/api/reports/inspections").then((r) => setInspectionStats(r.data)).catch(() => {});

    }

    api.get<NotificationItem[]>("/api/notifications").then((r) => setNotifications(r.data.slice(0, 5))).catch(() => {});

  }, [perms.canViewReports, user?.name]);



  const pendingInspections = inspectionStats?.pending ?? dash?.inspectionsByStatus?.find((s) => s.status === "Pending")?.count ?? 0;

  const completedInspections = inspectionStats?.completed ?? dash?.inspectionsByStatus?.find((s) => s.status === "Completed")?.count ?? 0;

  const overdueInspections = inspectionStats?.overdue ?? 0;

  const activeCount = extinguishers.filter((e) => e.status === "Active").length;

  const pendingUnits = extinguishers.filter((e) => e.status === "Pending Inspection").length;



  const stats = useMemo(

    () => [

      { label: "Total Extinguishers", value: String(dash?.inventory?.total ?? extinguishers.length), hint: "All registered units", accent: "primary" as const },

      { label: "Active Units", value: String(activeCount), hint: "Operational status", accent: "green" as const },

      { label: "Pending Inspections", value: String(pendingInspections || pendingUnits), hint: "Awaiting action", accent: "amber" as const },

      { label: "Expired", value: String(dash?.expiredExtinguishers ?? 0), hint: "Needs replacement", accent: "red" as const },

    ],

    [dash, extinguishers, activeCount, pendingInspections, pendingUnits]

  );



  const statusBreakdown = useMemo(() => {

    const counts: Record<string, number> = {};

    extinguishers.forEach((e) => { counts[e.status] = (counts[e.status] ?? 0) + 1; });

    const total = extinguishers.length || 1;

    return Object.entries(counts).map(([status, count]) => ({

      status,

      count,

      pct: Math.round((count / total) * 100),

      bar: status === "Active" ? "bg-green-500" : status.includes("Pending") ? "bg-amber-500" : status === "Expired" ? "bg-red-500" : "bg-blue-500",

    }));

  }, [extinguishers]);



  const typeCounts = useMemo(() => {

    const map: Record<string, number> = {};

    extinguishers.forEach((e) => { map[e.type] = (map[e.type] ?? 0) + 1; });

    return Object.entries(map).sort((a, b) => b[1] - a[1]);

  }, [extinguishers]);



  const recent = useMemo(() => extinguishers.slice(0, 6), [extinguishers]);

  const pieData = useMemo(() => statusBreakdown.map((s) => ({ name: s.status, value: s.count })), [statusBreakdown]);

  const typeChartData = useMemo(() => typeCounts.map(([name, value]) => ({ name, value })), [typeCounts]);



  const formatTimeAgo = (iso: string) => {

    const diff = Date.now() - new Date(iso).getTime();

    const mins = Math.floor(diff / 60000);

    if (mins < 60) return `${mins || 1}m ago`;

    const hrs = Math.floor(mins / 60);

    if (hrs < 24) return `${hrs}h ago`;

    return new Date(iso).toLocaleDateString();

  };



  const quickLinks = (

    [

      perms.canRegisterExtinguisher ? { label: "Register unit", href: "/dashboard/extinguishers?action=new", primary: true } : null,

      { label: "View inventory", href: "/dashboard/extinguishers", primary: false },

      { label: "Activity log", href: "/dashboard/activity", primary: false },

      perms.canScheduleInspection ? { label: "Inspections", href: "/dashboard/inspections", primary: false } : null,

      perms.canLogMaintenance ? { label: "Maintenance", href: "/dashboard/maintenance", primary: false } : null,

      perms.canViewReports ? { label: "Reports", href: "/dashboard/reports", primary: false } : null,

      perms.canManageUsers ? { label: "Users", href: "/dashboard/team", primary: false } : null,

    ].filter((a): a is { label: string; href: string; primary: boolean } => a !== null)

  );



  return (

    <PageShell>

      {/* Welcome hero */}

      <DashboardCard className="relative overflow-hidden animate-fade-in-up opacity-0 [animation-fill-mode:forwards]">

        <img src={images.background} alt="" className="absolute inset-0 h-full w-full object-cover" />

        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/90 via-primary-900/75 to-primary-800/60" />

        <div className="relative flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex gap-5 items-center">

            <img

              src={images.extinguisher}

              alt=""

              className="hidden sm:block h-20 w-20 rounded-2xl object-cover ring-4 ring-white/20 shadow-xl animate-float"

            />

            <div>

              <div className="flex flex-wrap items-center gap-2 mb-2">

                <h2 className="text-2xl font-bold text-white tracking-tight">{getGreeting()}, {userName}</h2>

                <RoleBadge className="bg-white/15 text-white border-white/25 backdrop-blur-sm" />

              </div>

              <p className="text-sm text-primary-100/90 max-w-2xl">{perms.description}</p>

              <p className="mt-2 text-xs text-primary-200/80">

                {pendingInspections || pendingUnits} pending review · {activeCount} active units · {dash?.maintenanceLogs ?? 0} maintenance logs

              </p>

            </div>

          </div>

          <div className="flex flex-wrap gap-2 shrink-0">

            {perms.canRegisterExtinguisher && (

              <Link to="/dashboard/extinguishers?action=new" className="btn-primary bg-white text-primary-700 hover:bg-primary-50 hover:text-primary-800 shadow-lg">

                Register extinguisher

              </Link>

            )}

            {perms.canScheduleInspection && (

              <Link to="/dashboard/inspections" className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-all duration-200">

                Schedule inspection

              </Link>

            )}

            {perms.canViewReports && (

              <Link to="/dashboard/reports" className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-all duration-200">

                View reports

              </Link>

            )}

          </div>

        </div>

      </DashboardCard>



      {/* Stats */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stats.map((s, i) => (

          <StatCard key={s.label} {...s} delay={i * 60} />

        ))}

      </div>



      {/* Charts */}

      {perms.canViewReports && (

        <div className="grid gap-6 xl:grid-cols-2">

          <DashboardCard className="p-5 animate-fade-in-up opacity-0 stagger-3 [animation-fill-mode:forwards]" hover>

            <h3 className="text-sm font-semibold text-foreground">Inventory by status</h3>

            <p className="text-xs text-muted-foreground mt-0.5 mb-2">Visual breakdown of all units</p>

            <StatusPieChart data={pieData} />

          </DashboardCard>

          <DashboardCard className="p-5 animate-fade-in-up opacity-0 stagger-4 [animation-fill-mode:forwards]" hover>

            <h3 className="text-sm font-semibold text-foreground">Inspection overview</h3>

            <p className="text-xs text-muted-foreground mt-0.5 mb-2">Pending, completed, and overdue</p>

            <InspectionBarChart pending={pendingInspections || pendingUnits} completed={completedInspections} overdue={overdueInspections} />

          </DashboardCard>

        </div>

      )}



      {/* Main grid — full width */}

      <div className="grid gap-6 xl:grid-cols-12">

        <DashboardCard className="xl:col-span-8 overflow-hidden animate-fade-in-up opacity-0 stagger-4 [animation-fill-mode:forwards]" hover>

          <CardHeader

            title="Recent Extinguishers"

            subtitle="Latest inventory updates"

            action={<Link to="/dashboard/extinguishers" className="link-action">View all →</Link>}

          />

          <div className="divide-y divide-border/60">

            {recent.map((r, i) => (

              <div

                key={r.id}

                className="flex items-center gap-4 px-5 py-4 hover:bg-primary-50/40 transition-colors duration-200"

                style={{ animationDelay: `${i * 40}ms` }}

              >

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-100 to-primary-50 text-sm font-bold text-primary-700 ring-1 ring-primary-200/50">

                  {r.type[0]}

                </div>

                <div className="flex-1 min-w-0">

                  <p className="text-sm font-semibold text-foreground truncate">{r.serialNumber}</p>

                  <p className="text-xs text-muted-foreground line-clamp-1">{r.location}</p>

                </div>

                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[r.status] || "bg-slate-100"}`}>{r.status}</span>

                <span className="text-xs text-muted-foreground whitespace-nowrap hidden md:block tabular-nums">{String(r.expiryDate).slice(0, 10)}</span>

              </div>

            ))}

            {recent.length === 0 && (

              <div className="px-5 py-12 text-center">

                <p className="text-sm font-medium">No extinguishers yet</p>

                <Link to="/dashboard/extinguishers" className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline">Register your first unit</Link>

              </div>

            )}

          </div>

        </DashboardCard>



        <div className="xl:col-span-4 space-y-6">

          <DashboardCard className="p-5 animate-fade-in-up opacity-0 stagger-5 [animation-fill-mode:forwards]" hover>

            <h3 className="text-sm font-semibold text-foreground">Status breakdown</h3>

            <p className="text-xs text-muted-foreground mt-0.5 mb-4">Distribution by status</p>

            <div className="space-y-4">

              {statusBreakdown.map((item) => (

                <div key={item.status}>

                  <div className="flex justify-between text-xs mb-1.5">

                    <span className="font-medium">{item.status}</span>

                    <span className="text-muted-foreground tabular-nums">{item.count} ({item.pct}%)</span>

                  </div>

                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">

                    <div className={`h-full rounded-full transition-all duration-700 ease-out ${item.bar}`} style={{ width: `${item.pct}%` }} />

                  </div>

                </div>

              ))}

              {statusBreakdown.length === 0 && <p className="text-xs text-muted-foreground">No data yet</p>}

            </div>

          </DashboardCard>



          <DashboardCard className="p-5 animate-fade-in-up opacity-0 stagger-6 [animation-fill-mode:forwards]" hover>

            <h3 className="text-sm font-semibold text-foreground">By type</h3>

            <p className="text-xs text-muted-foreground mt-0.5 mb-2">Units grouped by extinguisher type</p>

            {typeChartData.length === 0 ? <p className="text-xs text-muted-foreground">No data yet</p> : <TypeBarChart data={typeChartData} />}

          </DashboardCard>

        </div>

      </div>



      {/* Activity row */}

      <div className="grid gap-6 xl:grid-cols-2">

        <DashboardCard className="overflow-hidden animate-fade-in-up opacity-0 stagger-5 [animation-fill-mode:forwards]" hover>

          <CardHeader

            title="Recent activity"

            subtitle="Latest actions in your workspace"

            action={<Link to="/dashboard/activity" className="link-action">Full log →</Link>}

          />

          <div className="divide-y divide-border/60">

            {notifications.length === 0 ? (

              <p className="px-5 py-10 text-center text-sm text-muted-foreground">No recent activity yet</p>

            ) : (

              notifications.map((log) => (

                <div key={log.id} className="flex items-center gap-3 px-5 py-4 hover:bg-muted/30 transition-colors duration-200">

                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${ACTIVITY_COLORS[log.type] || "bg-slate-100 text-slate-600"}`}>{log.type}</span>

                  <div className="flex-1 min-w-0">

                    <p className="text-sm font-medium truncate">{log.title}</p>

                    <p className="text-xs text-muted-foreground truncate">{log.message}</p>

                  </div>

                  <span className="text-xs text-muted-foreground whitespace-nowrap">{formatTimeAgo(log.createdAt)}</span>

                </div>

              ))

            )}

          </div>

        </DashboardCard>



        <DashboardCard className="p-6 animate-fade-in-up opacity-0 stagger-6 [animation-fill-mode:forwards]" hover>

          <h3 className="text-sm font-semibold text-foreground">Workspace overview</h3>

          <p className="text-xs text-muted-foreground mt-0.5 mb-5">Quick summary for this week</p>

          <ul className="space-y-4">

            {[

              { value: extinguishers.length, label: "Total extinguishers managed", sub: "Across all registered facilities", color: "from-primary-500 to-primary-600" },

              { value: activeCount, label: "Units operational", sub: "Currently active in the field", color: "from-green-500 to-green-600" },

              { value: pendingInspections, label: "Items need attention", sub: "Pending inspections to complete", color: "from-amber-500 to-amber-600" },

            ].map((item) => (

              <li key={item.label} className="flex gap-4 items-center group">

                <div className={`h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200`}>

                  <span className="text-sm font-bold text-white tabular-nums">{item.value}</span>

                </div>

                <div>

                  <p className="text-sm font-medium">{item.label}</p>

                  <p className="text-xs text-muted-foreground">{item.sub}</p>

                </div>

              </li>

            ))}

          </ul>

        </DashboardCard>

      </div>



      {/* Quick actions */}

      <div className="flex flex-wrap gap-3 pb-2">

        {quickLinks.map((a) => (

          <Link

            key={a.label}

            to={a.href}

            className={a.primary ? "btn-primary" : "btn-secondary"}

          >

            {a.label}

          </Link>

        ))}

      </div>

    </PageShell>

  );

}


