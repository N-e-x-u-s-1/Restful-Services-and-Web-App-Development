import { useCallback, useEffect, useState } from "react";
import api from "@/lib/api";
import { getSessionUser } from "@/lib/auth-session";
import { getPermissions } from "@/lib/permissions";
import { useAppToast } from "@/context/ToastProvider";
import PageShell from "@/components/ui/PageShell";
import { cn } from "@/lib/utils";

export interface ActivityLogEntry {
  id: string;
  userId: string | null;
  userName: string;
  userRole: string;
  action: string;
  category: string;
  message: string;
  targetType: string | null;
  targetId: string | null;
  createdAt: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  auth: "bg-violet-50 text-violet-700",
  extinguisher: "bg-orange-50 text-orange-700",
  inspection: "bg-amber-50 text-amber-700",
  maintenance: "bg-blue-50 text-blue-700",
  user: "bg-pink-50 text-pink-700",
  profile: "bg-indigo-50 text-indigo-700",
  report: "bg-green-50 text-green-700",
};

const FILTERS = [
  { id: "all", label: "All" },
  { id: "auth", label: "Auth" },
  { id: "extinguisher", label: "Extinguishers" },
  { id: "inspection", label: "Inspections" },
  { id: "maintenance", label: "Maintenance" },
  { id: "user", label: "Users" },
  { id: "report", label: "Reports" },
];

export default function ActivityPage() {
  const toast = useAppToast();
  const perms = getPermissions(getSessionUser());
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const params = filter === "all" ? "" : `?category=${filter}`;
    api
      .get<ActivityLogEntry[]>(`/api/activity${params}`)
      .then((r) => setLogs(r.data))
      .catch(() => {
        setLogs([]);
        toast.error("Could not load activity", "Check that the API is running and try again.");
      })
      .finally(() => setLoading(false));
  }, [filter, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const exportLog = async () => {
    if (!perms.canExportReports) return;
    const token = sessionStorage.getItem("token");
    const base = import.meta.env.VITE_API_URL || "";
    try {
      const res = await fetch(`${base}/api/activity/export`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fsm-activity-log-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Activity log exported", "Download started.");
    } catch {
      toast.error("Export failed", "Could not download the activity log file.");
    }
  };

  return (
    <PageShell>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Activity Log</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Everything done on FSM — sign-ins, inventory changes, inspections, maintenance, and exports.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Also saved on the server at <code className="text-[11px] bg-muted px-1 py-0.5 rounded">backend/logs/activity.log</code>
          </p>
        </div>
        {perms.canExportReports && (
          <button type="button" onClick={exportLog} className="btn-secondary shrink-0">
            Download log file
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              "chip-filter",
              filter === f.id ? "chip-filter-active" : "chip-filter-inactive"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-white overflow-hidden">
        {loading ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">Loading activity...</p>
        ) : logs.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            No activity recorded yet. Actions will appear here as users work in the system.
          </p>
        ) : (
          <div className="divide-y divide-border max-h-[calc(100vh-280px)] overflow-y-auto">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:gap-4 sm:px-5 hover:bg-muted/30 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                      CATEGORY_COLORS[log.category] || "bg-slate-100 text-slate-600"
                    )}
                  >
                    {log.category}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                    {log.action.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-relaxed">{log.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {log.userName}
                    <span className="mx-1">·</span>
                    <span className="capitalize">{log.userRole}</span>
                  </p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap sm:pt-0.5">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
