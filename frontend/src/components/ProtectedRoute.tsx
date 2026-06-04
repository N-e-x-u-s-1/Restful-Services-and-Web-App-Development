/** Redirects unauthenticated users to /login before rendering dashboard routes. */
import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "@/lib/auth-session";

export default function ProtectedRoute() {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
