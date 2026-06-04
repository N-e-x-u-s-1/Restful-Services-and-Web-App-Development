import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { getSessionUser } from "@/lib/auth-session";
import { getPermissions } from "@/lib/permissions";
import { useAppToast } from "@/context/ToastProvider";
import PageShell, { PageHeader } from "@/components/ui/PageShell";
import { DashboardCard } from "@/components/ui/DashboardCard";
import type { Inspection, FireExtinguisher } from "@/lib/fsm-types";

export default function InspectionsPage() {
  const toast = useAppToast();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [canComplete, setCanComplete] = useState(false);
  const [canSchedule, setCanSchedule] = useState(false);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<{ extinguisherId: string; scheduledDate: string; scheduledTime: string }>();

  const load = () => api.get<Inspection[]>("/api/inspections").then((r) => setInspections(r.data)).catch(() => setInspections([]));

  useEffect(() => {
    const p = getPermissions(getSessionUser());
    setCanComplete(p.canCompleteInspection);
    setCanSchedule(p.canScheduleInspection);
    load();
    api.get<FireExtinguisher[]>("/api/extinguishers").then((r) => setExtinguishers(r.data));
  }, []);

  const onSchedule = async (data: { extinguisherId: string; scheduledDate: string; scheduledTime: string }) => {
    try {
      await api.post("/api/inspections", data);
      load();
      setModalOpen(false);
      reset();
      toast.success("Inspection scheduled", "The inspection was added to your calendar.");
    } catch {
      toast.error("Schedule failed", "Could not schedule this inspection. Try again.");
    }
  };

  const completeInspection = async (id: string) => {
    try {
      await api.patch(`/api/inspections/${id}/complete`, {});
      load();
      toast.success("Inspection completed", "The inspection was marked as done.");
    } catch {
      toast.error("Could not complete", "Failed to update inspection status.");
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Inspections"
        description="Schedule and track fire extinguisher inspections"
        actions={canSchedule && (
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">Schedule inspection</button>
        )}
      />

      <DashboardCard className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 bg-muted/40">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Serial</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Date</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Time</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</th>
              {canComplete && <th className="px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {inspections.map((i) => (
              <tr key={i.id} className="hover:bg-primary-50/30 transition-colors duration-200">
                <td className="px-5 py-3.5 font-medium">{i.serialNumber}</td>
                <td className="px-4 py-3.5 text-muted-foreground tabular-nums">{String(i.scheduledDate).slice(0, 10)}</td>
                <td className="px-4 py-3.5 text-muted-foreground tabular-nums">{String(i.scheduledTime).slice(0, 5)}</td>
                <td className="px-4 py-3.5">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${i.status === "Completed" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>{i.status}</span>
                </td>
                {canComplete && i.status === "Pending" && (
                  <td className="px-4 py-3.5 text-right">
                    <button type="button" className="text-primary-600 text-xs font-semibold hover:underline" onClick={() => completeInspection(i.id)}>Complete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {inspections.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No inspections scheduled yet.</p>}
      </DashboardCard>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <form onSubmit={handleSubmit(onSchedule)} className="relative bg-white rounded-2xl p-6 w-full max-w-md space-y-4 shadow-dialog animate-scale-in">
            <h3 className="font-semibold text-lg">Schedule Inspection</h3>
            <select {...register("extinguisherId", { required: true })} className="w-full border border-border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary-500">
              <option value="">Select unit</option>
              {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.serialNumber}</option>)}
            </select>
            <input type="date" {...register("scheduledDate", { required: true })} className="w-full border border-border rounded-xl px-3 py-2.5 text-sm" />
            <input type="time" {...register("scheduledTime", { required: true })} className="w-full border border-border rounded-xl px-3 py-2.5 text-sm" />
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">Schedule</button>
            </div>
          </form>
        </div>
      )}
    </PageShell>
  );
}
