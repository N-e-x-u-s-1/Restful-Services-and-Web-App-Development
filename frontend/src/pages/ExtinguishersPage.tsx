import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import PageShell, { PageHeader } from "@/components/ui/PageShell";
import { DashboardCard } from "@/components/ui/DashboardCard";
import { getSessionUser } from "@/lib/auth-session";
import { getPermissions } from "@/lib/permissions";
import { useAppToast } from "@/context/ToastProvider";
import { cn } from "@/lib/utils";
import {
  type FireExtinguisher,
  type ExtinguisherType,
  type ExtinguisherSize,
  type ExtinguisherStatus,
  EXTINGUISHER_TYPES,
  EXTINGUISHER_SIZES,
  EXTINGUISHER_STATUSES,
} from "@/lib/fsm-types";

interface Form {
  serialNumber: string;
  location: string;
  type: ExtinguisherType;
  size: ExtinguisherSize;
  installationDate: string;
  expiryDate: string;
  status: ExtinguisherStatus;
}

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-green-50 text-green-700 border-green-200",
  "Pending Inspection": "bg-amber-50 text-amber-700 border-amber-200",
  "Under Maintenance": "bg-blue-50 text-blue-700 border-blue-200",
  Expired: "bg-red-50 text-red-700 border-red-200",
  Decommissioned: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function ExtinguishersPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [items, setItems] = useState<FireExtinguisher[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FireExtinguisher | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<FireExtinguisher | null>(null);
  const toast = useAppToast();
  const [canEdit, setCanEdit] = useState(false);
  const [canDelete, setCanDelete] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Form>();

  const load = () => api.get<FireExtinguisher[]>("/api/extinguishers").then((r) => setItems(r.data)).catch(() => setItems([]));

  useEffect(() => {
    const user = getSessionUser();
    const p = getPermissions(user);
    setCanEdit(p.canEditExtinguisher);
    setCanDelete(p.canDeleteExtinguisher);
    load();
  }, []);

  useEffect(() => {
    if (searchParams.get("action") === "new" && canEdit) {
      openNew();
      navigate("/dashboard/extinguishers", { replace: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canEdit]);

  const openNew = () => {
    setEditing(null);
    reset({ serialNumber: "", location: "", type: "Water", size: "5 lb", installationDate: new Date().toISOString().slice(0, 10), expiryDate: "", status: "Active" });
    setModalOpen(true);
  };

  const onSubmit = async (data: Form) => {
    try {
      if (editing) {
        await api.put(`/api/extinguishers/${editing.id}`, data);
        toast.success("Extinguisher updated", "Changes were saved successfully.");
      } else {
        await api.post("/api/extinguishers", data);
        toast.success("Extinguisher registered", "The unit was added to your inventory.");
      }
      load();
      setModalOpen(false);
    } catch {
      toast.error("Could not save extinguisher", "Check that the serial number is unique and try again.");
    }
  };

  const filtered = items.filter((r) => {
    const matchSearch = r.serialNumber.toLowerCase().includes(search.toLowerCase()) || r.location.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (filterStatus === "All" || r.status === filterStatus);
  });

  return (
    <PageShell>
      <PageHeader
        title="Fire Extinguishers"
        description={`${items.length} total units in inventory`}
        actions={canEdit && (
          <button type="button" onClick={openNew} className="btn-primary">
            + Register unit
          </button>
        )}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input type="text" placeholder="Search serial or location..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", ...EXTINGUISHER_STATUSES].map((s) => (
            <button key={s} onClick={() => setFilterStatus(s)} className={cn("chip-filter", filterStatus === s ? "chip-filter-active" : "chip-filter-inactive")}>{s}</button>
          ))}
        </div>
      </div>

      <DashboardCard className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <svg className="h-7 w-7 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048" /></svg>
            </div>
            <p className="text-sm font-semibold text-foreground">No extinguishers found</p>
            <p className="mt-1 text-xs text-muted-foreground">Try adjusting your search or filters.</p>
            {canEdit && <button onClick={openNew} className="mt-4 link-action text-sm">Register your first unit →</button>}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Serial</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Location</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Expiry</th>
                {canEdit && <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((r) => (
                <tr key={r.id} className="table-row-interactive">
                  <td className="px-5 py-3.5"><p className="font-medium text-foreground">{r.serialNumber}</p><p className="text-xs text-muted-foreground">{r.size}</p></td>
                  <td className="px-4 py-3.5 text-muted-foreground">{r.location}</td>
                  <td className="px-4 py-3.5 text-muted-foreground">{r.type}</td>
                  <td className="px-4 py-3.5"><span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[r.status] || ""}`}>{r.status}</span></td>
                  <td className="px-4 py-3.5 text-muted-foreground hidden md:table-cell">{String(r.expiryDate).slice(0, 10)}</td>
                  {canEdit && (
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditing(r); reset({ serialNumber: r.serialNumber, location: r.location, type: r.type, size: r.size, installationDate: String(r.installationDate).slice(0, 10), expiryDate: String(r.expiryDate).slice(0, 10), status: r.status }); setModalOpen(true); }} className="icon-btn h-8 w-8" title="Edit">
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                        </button>
                        {canDelete && (
                          <button onClick={() => setDeleteTarget(r)} className="icon-btn h-8 w-8 hover:bg-red-50 hover:text-red-600" title="Delete">
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DashboardCard>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-backdrop" onClick={() => setModalOpen(false)} />
          <div className="modal-panel max-w-md">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-base font-semibold">{editing ? "Edit Extinguisher" : "Register Extinguisher"}</h2>
              <button onClick={() => setModalOpen(false)} className="icon-btn"><svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label-field">Serial number</label>
                <input {...register("serialNumber", { required: "Required." })} className={cn("input-field", errors.serialNumber && "input-field-error")} />
              </div>
              <div>
                <label className="label-field">Location</label>
                <input {...register("location", { required: true })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label-field">Type</label><select {...register("type")} className="select-field">{EXTINGUISHER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className="label-field">Size</label><select {...register("size")} className="select-field">{EXTINGUISHER_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label-field">Installation</label><input type="date" {...register("installationDate", { required: true })} className="input-field" /></div>
                <div><label className="label-field">Expiry</label><input type="date" {...register("expiryDate", { required: true })} className="input-field" /></div>
              </div>
              <div><label className="label-field">Status</label><select {...register("status")} className="select-field">{EXTINGUISHER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">{isSubmitting ? "Saving..." : editing ? "Save Changes" : "Register"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal-backdrop" onClick={() => setDeleteTarget(null)} />
          <div className="modal-panel max-w-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
              <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
            </div>
            <h3 className="text-base font-semibold">Delete unit?</h3>
            <p className="mt-1.5 text-sm text-muted-foreground"><span className="font-medium text-foreground">&ldquo;{deleteTarget.serialNumber}&rdquo;</span> will be permanently deleted.</p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={async () => {
                  try {
                    await api.delete(`/api/extinguishers/${deleteTarget.id}`);
                    toast.success("Extinguisher deleted", "The unit was removed from inventory.");
                    load();
                    setDeleteTarget(null);
                  } catch {
                    toast.error("Delete failed", "Could not remove this extinguisher.");
                    setDeleteTarget(null);
                  }
                }}
                className="btn-danger flex-1"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </PageShell>
  );
}
