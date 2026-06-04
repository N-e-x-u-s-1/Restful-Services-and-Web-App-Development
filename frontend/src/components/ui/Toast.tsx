import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import type { ToastFlash, ToastType } from "@/lib/toast-flash";

const STYLES: Record<ToastType, { ring: string; icon: string; bg: string }> = {
  success: {
    ring: "ring-green-500/20",
    icon: "bg-green-100 text-green-600",
    bg: "border-green-200/80 bg-white",
  },
  welcome: {
    ring: "ring-primary-500/25",
    icon: "bg-primary-100 text-primary-600",
    bg: "border-primary-200/80 bg-white",
  },
  info: {
    ring: "ring-blue-500/20",
    icon: "bg-blue-100 text-blue-600",
    bg: "border-blue-200/80 bg-white",
  },
  error: {
    ring: "ring-red-500/20",
    icon: "bg-red-100 text-red-600",
    bg: "border-red-200/80 bg-white",
  },
};

function ToastIcon({ type }: { type: ToastType }) {
  if (type === "welcome") {
    return (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    );
  }
  if (type === "error") {
    return (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
      </svg>
    );
  }
  if (type === "info") {
    return (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

export function Toast({ flash, onClose }: { flash: ToastFlash; onClose: () => void }) {
  const [visible, setVisible] = useState(false);
  const s = STYLES[flash.type];

  useEffect(() => {
    const enter = requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 4500);
    return () => {
      cancelAnimationFrame(enter);
      clearTimeout(timer);
    };
  }, [onClose, flash.title]);

  return createPortal(
    <div
      className={cn(
        "fixed top-5 right-4 left-4 sm:left-auto z-[200] sm:w-[380px] transition-all duration-300 ease-out",
        visible ? "translate-y-0 opacity-100 scale-100" : "-translate-y-3 opacity-0 scale-95"
      )}
      role="status"
      aria-live="polite"
    >
      <div
        className={cn(
          "flex gap-4 rounded-2xl border p-4 shadow-xl shadow-primary-900/10 ring-4 backdrop-blur-sm",
          s.bg,
          s.ring
        )}
      >
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", s.icon)}>
          <ToastIcon type={flash.type} />
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          <p className="text-sm font-semibold text-foreground">{flash.title}</p>
          {flash.message && (
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{flash.message}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => { setVisible(false); setTimeout(onClose, 200); }}
          className="icon-btn h-8 w-8 shrink-0 self-start"
          aria-label="Dismiss"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>,
    document.body
  );
}
