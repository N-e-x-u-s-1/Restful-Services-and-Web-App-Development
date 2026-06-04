import { Navigate } from "react-router-dom";
import { getSessionUser, hasRole, type UserRole } from "@/lib/auth-session";

export default function RoleRoute({ roles, children }: { roles: UserRole[]; children: React.ReactNode }) {
  const user = getSessionUser();
  if (!hasRole(user, ...roles)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
