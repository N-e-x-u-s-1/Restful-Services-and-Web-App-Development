import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import api from "@/lib/api";
import { useAppToast } from "@/context/ToastProvider";
import { cn } from "@/lib/utils";
import PageShell, { PageHeader } from "@/components/ui/PageShell";
import { DashboardCard } from "@/components/ui/DashboardCard";
import { getSessionUser, type AppUser, type UserRole } from "@/lib/auth-session";

const ROLES: UserRole[] = ["admin", "inspector", "user"];

export default function TeamPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AppUser | null>(null);
  const toast = useAppToast();

  const load = () =>
    api.get<AppUser[]>("/api/users").then((r) => setUsers(r.data)).catch(() => {
      toast.error("Could not load team", "Refresh the page or try again later.");
    });

  useEffect(() => {
    const session = getSessionUser();
    if (session?.role !== "admin") {
      navigate("/dashboard", { replace: true });
      return;
    }
    setCurrentUserId(session.id);
    load();
  }, [navigate]);

  const updateRole = async (user: AppUser, role: UserRole) => {
    try {
      await api.patch(`/api/users/${user.id}/role`, { role });
      setUsers((prev) => prev.map((x) => (x.id === user.id ? { ...x, role } : x)));
      toast.success("Role updated", `${user.name} now has the ${role} role.`);
    } catch (err) {
      const msg = isAxiosError(err) ? err.response?.data?.message : null;
      toast.error("Update failed", msg || "Could not change this user's role.");
    }
  };

  const deleteUser = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/users/${deleteTarget.id}`);
      setUsers((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success("User removed", `${deleteTarget.name} was deleted from the team.`);
    } catch (err) {
      const msg = isAxiosError(err) ? err.response?.data?.message : null;
      toast.error("Delete failed", msg || "Could not remove this user.");
      setDeleteTarget(null);
    }
  };

  return (
    <PageShell>
      <PageHeader title="User Management" description="Manage team members, roles, and access" />

      <DashboardCard className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Role</th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <tr key={u.id} className="table-row-interactive">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-foreground">{u.name}</p>
                    {isSelf && <p className="text-xs text-muted-foreground">You</p>}
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3.5">
                    <select
                      value={u.role || "user"}
                      disabled={isSelf}
                      onChange={(e) => updateRole(u, e.target.value as UserRole)}
                      className={cn(
                        "select-field w-auto min-w-[120px] py-2 capitalize text-xs font-medium",
                        isSelf && "opacity-60 cursor-not-allowed"
                      )}
                      title={isSelf ? "You cannot change your own role" : "Change role"}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => setDeleteTarget(u)}
                        className={cn(
                          "icon-btn h-8 w-8 hover:bg-red-50 hover:text-red-600",
                          isSelf && "opacity-40 cursor-not-allowed hover:bg-transparent hover:text-muted-foreground"
                        )}
                        title={isSelf ? "You cannot delete your own account" : "Delete user"}
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {users.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">No users found.</p>
        )}
      </DashboardCard>

      {deleteTarget &&
        createPortal(
          <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
            <div className="modal-panel max-w-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-50">
                <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold">Delete user?</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{deleteTarget.name}</span> ({deleteTarget.email}) will be permanently removed.
              </p>
              <div className="mt-5 flex gap-3">
                <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="button" onClick={deleteUser} className="btn-danger flex-1">Delete</button>
              </div>
            </div>
          </div>,
          document.body
        )}

    </PageShell>
  );
}
