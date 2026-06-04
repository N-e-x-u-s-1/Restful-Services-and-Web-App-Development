import type { AppUser, UserRole } from "@/lib/auth-session";

export interface RolePermissions {
  nav: string[];
  canManageUsers: boolean;
  canManageSettings: boolean;
  canViewReports: boolean;
  canExportReports: boolean;
  canRegisterExtinguisher: boolean;
  canEditExtinguisher: boolean;
  canDeleteExtinguisher: boolean;
  canScheduleInspection: boolean;
  canCompleteInspection: boolean;
  canLogMaintenance: boolean;
  canCancelInspection: boolean;
  label: string;
  description: string;
}

/** RBAC aligned with instruction.md */
export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  admin: {
    nav: ["dashboard", "extinguishers", "inspections", "maintenance", "reports", "activity", "team", "settings", "profile"],
    canManageUsers: true,
    canManageSettings: true,
    canViewReports: true,
    canExportReports: true,
    canRegisterExtinguisher: true,
    canEditExtinguisher: true,
    canDeleteExtinguisher: true,
    canScheduleInspection: true,
    canCompleteInspection: true,
    canLogMaintenance: true,
    canCancelInspection: true,
    label: "Administrator",
    description: "Full access — users, settings, inventory, inspections, maintenance, and reports.",
  },
  inspector: {
    nav: ["dashboard", "extinguishers", "inspections", "maintenance", "reports", "activity", "profile"],
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: true,
    canExportReports: true,
    canRegisterExtinguisher: true,
    canEditExtinguisher: true,
    canDeleteExtinguisher: false,
    canScheduleInspection: true,
    canCompleteInspection: true,
    canLogMaintenance: true,
    canCancelInspection: true,
    label: "Inspector",
    description: "Conduct inspections, log maintenance, and manage field inventory.",
  },
  user: {
    nav: ["dashboard", "extinguishers", "inspections", "activity", "profile"],
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canExportReports: false,
    canRegisterExtinguisher: false,
    canEditExtinguisher: false,
    canDeleteExtinguisher: false,
    canScheduleInspection: true,
    canCompleteInspection: false,
    canLogMaintenance: false,
    canCancelInspection: false,
    label: "User",
    description: "View extinguisher status, schedule inspections, and review history.",
  },
};

export function getPermissions(user: AppUser | null): RolePermissions {
  const role = user?.role ?? "user";
  return ROLE_PERMISSIONS[role] ?? ROLE_PERMISSIONS.user;
}

export function canAccessNav(user: AppUser | null, navId: string): boolean {
  return getPermissions(user).nav.includes(navId);
}
