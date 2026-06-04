export type UserRole = "admin" | "inspector" | "user";

export interface AppUser {
  id: string;
  firstName?: string;
  lastName?: string;
  name: string;
  email: string;
  role?: UserRole;
  emailVerified?: boolean;
}

export function isMockAuth(): boolean {
  return import.meta.env.VITE_MOCK_AUTH === "true";
}

export function isMockToken(token: string | null): boolean {
  return Boolean(token?.startsWith("mock_"));
}

export function setSession(user: AppUser, token?: string): void {
  sessionStorage.setItem("token", token || `mock_${Date.now()}`);
  sessionStorage.setItem("user", JSON.stringify(user));
}

export function getSessionUser(): AppUser | null {
  const raw = sessionStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AppUser;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  sessionStorage.removeItem("auth_flash");
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function hasRole(user: AppUser | null, ...roles: UserRole[]): boolean {
  if (!user?.role) return false;
  return roles.includes(user.role);
}

export function isAuthenticated(): boolean {
  return Boolean(sessionStorage.getItem("token"));
}
