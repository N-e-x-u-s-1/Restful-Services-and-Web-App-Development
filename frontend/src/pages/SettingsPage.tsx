import { useState } from "react";
import { cn } from "@/lib/utils";
import RoleBadge from "@/components/RoleBadge";
import { useAppToast } from "@/context/ToastProvider";
import PageShell from "@/components/ui/PageShell";

export default function SettingsPage() {
  const toast = useAppToast();
  const [notifications, setNotifications] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  return (
    <PageShell className="max-w-3xl mx-auto w-full">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">System Settings</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Admin-only workspace and organization configuration</p>
        </div>
        <RoleBadge />
      </div>

      <div className="rounded-2xl border border-border/70 bg-white/90 backdrop-blur-sm shadow-sm p-6 space-y-6 transition-all duration-300 hover:shadow-md">
        <div>
          <h3 className="font-semibold text-foreground mb-4">General</h3>
          <div className="space-y-4">
            <div>
              <label className="label-field">Organization name</label>
              <input defaultValue="TZW LTD" className="input-field" />
            </div>
            <div>
              <label className="label-field">Default facility</label>
              <input defaultValue="Main Campus" placeholder="e.g. Building A" className="input-field" />
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="font-semibold text-foreground mb-4">Notifications</h3>
          <div className="space-y-4">
            {[
              { label: "In-app notifications", desc: "Show alerts for inspections and expirations", checked: notifications, onChange: setNotifications },
              { label: "Email alerts", desc: "Receive inspection and compliance emails via FSM", checked: emailAlerts, onChange: setEmailAlerts },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => item.onChange(!item.checked)}
                  className={cn("relative h-6 w-11 rounded-full transition-colors", item.checked ? "bg-primary-600" : "bg-muted")}
                >
                  <span className={cn("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", item.checked && "translate-x-5")} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <button
            type="button"
            className="btn-primary"
            onClick={() => toast.success("Preferences saved", "Your organization settings were updated.")}
          >
            Save preferences
          </button>
        </div>
      </div>
    </PageShell>
  );
}
