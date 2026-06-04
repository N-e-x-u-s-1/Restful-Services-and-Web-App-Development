import { getPermissions } from "@/lib/permissions";
import { getSessionUser } from "@/lib/auth-session";
import { cn } from "@/lib/utils";

const STYLES = {
  admin: "bg-violet-50 text-violet-700 border-violet-200",
  inspector: "bg-sky-50 text-sky-700 border-sky-200",
  user: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function RoleBadge({ className }: { className?: string }) {
  const user = getSessionUser();
  const role = user?.role ?? "user";
  const perms = getPermissions(user);

  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", STYLES[role], className)}>
      {perms.label}
    </span>
  );
}
