/**
 * Global toast notifications + consumes auth flash after redirect (login, logout).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Toast } from "@/components/ui/Toast";
import { consumePersistedToast, type ToastFlash } from "@/lib/toast-flash";

interface ToastContextValue {
  showToast: (flash: ToastFlash) => void;
  success: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [flash, setFlash] = useState<ToastFlash | null>(null);
  const dismiss = useCallback(() => setFlash(null), []);
  const showToast = useCallback((next: ToastFlash) => setFlash(next), []);

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (title, message) => showToast({ type: "success", title, message }),
      info: (title, message) => showToast({ type: "info", title, message }),
      error: (title, message) => showToast({ type: "error", title, message }),
    }),
    [showToast]
  );

  // Show welcome / sign-out messages after navigation from auth pages
  useEffect(() => {
    const persisted = consumePersistedToast();
    if (persisted) showToast(persisted);
  }, [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {flash && <Toast flash={flash} onClose={dismiss} />}
    </ToastContext.Provider>
  );
}

export function useAppToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useAppToast must be used within ToastProvider");
  return ctx;
}
