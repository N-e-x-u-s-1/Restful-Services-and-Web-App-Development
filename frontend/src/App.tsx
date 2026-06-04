/** Client-side routes: public landing/auth, protected dashboard with role gates. */
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import RoleRoute from "@/components/RoleRoute";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import VerifyEmailPage from "@/pages/VerifyEmailPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import DashboardPage from "@/pages/DashboardPage";
import ExtinguishersPage from "@/pages/ExtinguishersPage";
import InspectionsPage from "@/pages/InspectionsPage";
import MaintenancePage from "@/pages/MaintenancePage";
import ReportsPage from "@/pages/ReportsPage";
import TeamPage from "@/pages/TeamPage";
import ProfilePage from "@/pages/ProfilePage";
import ActivityPage from "@/pages/ActivityPage";
import SettingsPage from "@/pages/SettingsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/extinguishers" element={<ExtinguishersPage />} />
          <Route path="/dashboard/inspections" element={<InspectionsPage />} />
          <Route path="/dashboard/maintenance" element={<RoleRoute roles={["admin", "inspector"]}><MaintenancePage /></RoleRoute>} />
          <Route path="/dashboard/reports" element={<RoleRoute roles={["admin", "inspector"]}><ReportsPage /></RoleRoute>} />
          <Route path="/dashboard/activity" element={<ActivityPage />} />
          <Route path="/dashboard/settings" element={<RoleRoute roles={["admin"]}><SettingsPage /></RoleRoute>} />
          <Route path="/dashboard/team" element={<RoleRoute roles={["admin"]}><TeamPage /></RoleRoute>} />
          <Route path="/dashboard/profile" element={<ProfilePage />} />
          <Route path="/dashboard/records" element={<Navigate to="/dashboard/extinguishers" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
