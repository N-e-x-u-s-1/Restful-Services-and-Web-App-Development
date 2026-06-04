import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { getSessionUser } from "@/lib/auth-session";
import { getPermissions } from "@/lib/permissions";
import { useAppToast } from "@/context/ToastProvider";
import { cn } from "@/lib/utils";
import PageShell, { PageHeader } from "@/components/ui/PageShell";
import { DashboardCard } from "@/components/ui/DashboardCard";
import type { MaintenanceLog, FireExtinguisher } from "@/lib/fsm-types";

const COMMON_ACTIONS = [
  "Pressure check",
  "Recharge / refill",
  "Hydrostatic test",
  "Seal / pin replacement",
  "Annual service",
  "Repair / part replacement",
  "Other",
];

interface MaintenanceForm {
  extinguisherId: string;
  actionTaken: string;
  maintenanceDate: string;
  issuesIdentified: string;
  notes: string;
}

export default function MaintenancePage() {
  const [logs, setLogs] = useState<MaintenanceLog[]>([]);
  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [canLog, setCanLog] = useState(false);
  const toast = useAppToast();

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<MaintenanceForm>();

  const onInvalid = () => {
    toast.error("Check the form", "Select a unit, action, and maintenance date.");
  };

  const load = () =>
    api.get<MaintenanceLog[]>("/api/maintenance").then((r) => setLogs(r.data)).catch(() => setLogs([]));

  const openModal = () => {
    reset({
      extinguisherId: "",
      actionTaken: "",
      maintenanceDate: new Date().toISOString().slice(0, 10),
      issuesIdentified: "",
      notes: "",
    });
    setModalOpen(true);
  };

  useEffect(() => {
    setCanLog(getPermissions(getSessionUser()).canLogMaintenance);
    load();
    api.get<FireExtinguisher[]>("/api/extinguishers").then((r) => setExtinguishers(r.data));
  }, []);

  const onSubmit = async (data: MaintenanceForm) => {
    try {
      await api.post("/api/maintenance", data);
      load();
      setModalOpen(false);
      toast.success("Maintenance logged", "The maintenance record was saved successfully.");
    } catch {
      toast.error("Could not log maintenance", "Check all required fields and try again.");
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Maintenance"
        description="Log and review maintenance activities"
        actions={canLog && (
          <button type="button" onClick={openModal} className="btn-primary">
            + Log maintenance
          </button>
        )}
      />

      <DashboardCard className="overflow-hidden">
        {logs.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No logs yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Unit</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Issues</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((m) => (
                  <tr key={m.id} className="table-row-interactive">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-foreground">{m.serialNumber}</p>
                      <p className="text-xs text-muted-foreground">{m.location}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/10">
                        {m.actionTaken}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground tabular-nums whitespace-nowrap">
                      {String(m.maintenanceDate).slice(0, 10)}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground hidden md:table-cell max-w-[200px] truncate">
                      {m.issuesIdentified || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground hidden lg:table-cell max-w-[220px] truncate">
                      {m.notes || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardCard>

      {modalOpen &&
        createPortal(
          <div className="modal-overlay" onClick={() => setModalOpen(false)}>
            <div
              className="modal-panel max-w-md"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="maintenance-modal-title"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 id="maintenance-modal-title" className="text-base font-semibold">Log maintenance</h2>
                <button type="button" onClick={() => setModalOpen(false)} className="icon-btn" aria-label="Close">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="space-y-4">
                <div>
                  <label htmlFor="extinguisherId" className="label-field">Fire extinguisher</label>
                  <select
                    id="extinguisherId"
                    {...register("extinguisherId", { required: "Select a unit." })}
                    className={cn("select-field", errors.extinguisherId && "input-field-error")}
                  >
                    <option value="">Select unit…</option>
                    {extinguishers.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.serialNumber} — {e.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="actionTaken" className="label-field">Action taken</label>
                  <input
                    id="actionTaken"
                    list="maintenance-actions"
                    placeholder="e.g. Recharge / refill"
                    {...register("actionTaken", { required: "Required." })}
                    className={cn("input-field", errors.actionTaken && "input-field-error")}
                  />
                  <datalist id="maintenance-actions">
                    {COMMON_ACTIONS.map((a) => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="maintenanceDate" className="label-field">Maintenance date</label>
                  <input
                    id="maintenanceDate"
                    type="date"
                    {...register("maintenanceDate", { required: "Required." })}
                    className={cn("input-field", errors.maintenanceDate && "input-field-error")}
                  />
                </div>

                <div>
                  <label htmlFor="issuesIdentified" className="label-field">Issues identified</label>
                  <textarea id="issuesIdentified" rows={2} placeholder="Optional" {...register("issuesIdentified")} className="textarea-field" />
                </div>

                <div>
                  <label htmlFor="notes" className="label-field">Notes</label>
                  <textarea id="notes" rows={2} placeholder="Optional" {...register("notes")} className="textarea-field" />
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">{isSubmitting ? "Saving…" : "Save"}</button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

    </PageShell>
  );
}
