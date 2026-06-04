import { useEffect, useState } from "react";
import api from "@/lib/api";
import { getSessionUser } from "@/lib/auth-session";
import { getPermissions } from "@/lib/permissions";
import { useAppToast } from "@/context/ToastProvider";
import PageShell, { PageHeader } from "@/components/ui/PageShell";
import { InspectionBarChart, StatusPieChart } from "@/components/charts/DashboardCharts";

const REPORT_TYPES = [
  { id: "inventory", label: "Inventory Report", desc: "Total units, status, and expiry overview" },
  { id: "inspections", label: "Inspection Report", desc: "Pending, completed, and overdue inspections" },
  { id: "compliance", label: "Compliance Report", desc: "Expired extinguishers only (CSV/PDF export matches)" },
  { id: "maintenance", label: "Maintenance Report", desc: "Maintenance history and frequency" },
];

function ExportLinks({ onExport, enabled, reportType }: { onExport: (type: string, format: "csv" | "pdf") => void; enabled: boolean; reportType: string }) {
  if (!enabled) return <p className="text-xs text-muted-foreground mt-4">View only</p>;
  return (
    <div className="mt-4 flex gap-3">
      <button type="button" onClick={() => onExport(reportType, "csv")} className="text-xs font-medium text-primary-600 hover:underline">Export CSV</button>
      <button type="button" onClick={() => onExport(reportType, "pdf")} className="text-xs font-medium text-primary-600 hover:underline">Export PDF</button>
    </div>
  );
}

export default function ReportsPage() {
  const toast = useAppToast();
  const perms = getPermissions(getSessionUser());
  const [inventory, setInventory] = useState<{ total?: number; byStatus?: { status: string; count: number }[] } | null>(null);
  const [inspections, setInspections] = useState<{ pending?: number; completed?: number; overdue?: number } | null>(null);
  const [compliance, setCompliance] = useState<{ expiredCount?: number } | null>(null);
  const [maintenance, setMaintenance] = useState<{ totalLogs?: number } | null>(null);

  useEffect(() => {
    api.get("/api/reports/inventory").then((r) => setInventory(r.data)).catch(() => {
      toast.error("Reports unavailable", "Could not load inventory summary.");
    });
    api.get("/api/reports/inspections").then((r) => setInspections(r.data)).catch(() => {
      toast.error("Reports unavailable", "Could not load inspection summary.");
    });
    api.get("/api/reports/compliance").then((r) => setCompliance(r.data)).catch(() => {
      toast.error("Compliance unavailable", "Could not load compliance data. Check that the API is running.");
    });
    api.get("/api/reports/maintenance").then((r) => setMaintenance(r.data)).catch(() => {
      toast.error("Reports unavailable", "Could not load maintenance summary.");
    });
  }, [toast]);

  const exportReport = async (type: string, format: "csv" | "pdf") => {
    if (!perms.canExportReports) return;
    const token = sessionStorage.getItem("token");
    const base = import.meta.env.VITE_API_URL || "";
    try {
      const res = await fetch(`${base}/api/reports/export/${type}/${format}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${type}-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report exported", `Your ${type} report (${format.toUpperCase()}) is downloading.`);
    } catch {
      toast.error("Export failed", "Could not download this report. Try again.");
    }
  };

  return (
    <PageShell>
      <PageHeader title="Reports & Analytics" description="Real-time inventory, inspection, compliance, and maintenance reports" />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="font-semibold text-foreground">Inventory</h3>
          <p className="text-3xl font-bold text-primary-600 mt-2">{inventory?.total ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-1">Total fire extinguishers</p>
          <ExportLinks reportType="inventory" enabled={perms.canExportReports} onExport={exportReport} />
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="font-semibold text-foreground">Inspections</h3>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div><p className="text-lg font-bold text-amber-600">{inspections?.pending ?? 0}</p><p className="text-[10px] text-muted-foreground">Pending</p></div>
            <div><p className="text-lg font-bold text-green-600">{inspections?.completed ?? 0}</p><p className="text-[10px] text-muted-foreground">Done</p></div>
            <div><p className="text-lg font-bold text-red-600">{inspections?.overdue ?? 0}</p><p className="text-[10px] text-muted-foreground">Overdue</p></div>
          </div>
          <ExportLinks reportType="inspections" enabled={perms.canExportReports} onExport={exportReport} />
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="font-semibold text-foreground">Compliance</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">{compliance?.expiredCount ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-1">Expired units (past expiry or status Expired). Export includes these only.</p>
          <ExportLinks reportType="compliance" enabled={perms.canExportReports} onExport={exportReport} />
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="font-semibold text-foreground">Maintenance</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">{maintenance?.totalLogs ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-1">Total maintenance log entries</p>
          <ExportLinks reportType="maintenance" enabled={perms.canExportReports} onExport={exportReport} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="font-semibold text-foreground">Status distribution</h3>
          <p className="text-xs text-muted-foreground mt-0.5 mb-2">Inventory by operational status</p>
          <StatusPieChart data={(inventory?.byStatus ?? []).map((s) => ({ name: s.status, value: s.count }))} />
        </div>
        <div className="rounded-xl border border-border bg-white p-5">
          <h3 className="font-semibold text-foreground">Inspection metrics</h3>
          <p className="text-xs text-muted-foreground mt-0.5 mb-2">Workload at a glance</p>
          <InspectionBarChart pending={inspections?.pending ?? 0} completed={inspections?.completed ?? 0} overdue={inspections?.overdue ?? 0} />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-5">
        <h3 className="font-semibold text-foreground mb-1">Export all report types</h3>
        <p className="text-xs text-muted-foreground mb-4">Download full datasets for audits and handover</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {REPORT_TYPES.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-lg border border-border px-4 py-3.5 hover:bg-muted/30 transition-colors">
              <div>
                <p className="text-sm font-medium text-foreground">{r.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{r.desc}</p>
              </div>
              {perms.canExportReports ? (
                <div className="flex gap-3 shrink-0 ml-4">
                  <button type="button" onClick={() => exportReport(r.id, "csv")} className="text-xs font-medium text-primary-600 hover:underline">CSV</button>
                  <button type="button" onClick={() => exportReport(r.id, "pdf")} className="text-xs font-medium text-primary-600 hover:underline">PDF</button>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground shrink-0 ml-4">View only</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
