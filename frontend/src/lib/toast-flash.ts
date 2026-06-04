export type ToastType = "success" | "info" | "welcome" | "error";

export interface ToastFlash {
  type: ToastType;
  title: string;
  message?: string;
}

const PERSIST_KEY = "auth_flash";

/** Survives navigation (login, logout, signup redirect) */
export function setPersistedToast(flash: ToastFlash): void {
  sessionStorage.setItem(PERSIST_KEY, JSON.stringify(flash));
}

export function consumePersistedToast(): ToastFlash | null {
  const raw = sessionStorage.getItem(PERSIST_KEY);
  if (!raw) return null;
  sessionStorage.removeItem(PERSIST_KEY);
  try {
    return JSON.parse(raw) as ToastFlash;
  } catch {
    return null;
  }
}
