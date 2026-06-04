import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { getInitials, getSessionUser } from "@/lib/auth-session";
import { cn } from "@/lib/utils";
import { useAppToast } from "@/context/ToastProvider";
import PageShell from "@/components/ui/PageShell";

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ProfilePage() {
  const toast = useAppToast();
  const [tab, setTab] = useState<"profile" | "security">("profile");
  const [avatarInitials, setAvatarInitials] = useState("U");
  const [displayName, setDisplayName] = useState("");
  const [displayEmail, setDisplayEmail] = useState("");
  const [role, setRole] = useState("");

  const profile = useForm<ProfileForm>();
  const password = useForm<PasswordForm>();

  useEffect(() => {
    api.get("/api/users/profile").then((res) => {
      const u = res.data;
      setDisplayName(u.name);
      setDisplayEmail(u.email);
      setRole(u.role || "");
      setAvatarInitials(getInitials(u.name));
      profile.reset({ firstName: u.firstName, lastName: u.lastName, email: u.email });
      sessionStorage.setItem("user", JSON.stringify(u));
    }).catch(() => {
      const u = getSessionUser();
      if (!u) return;
      setDisplayName(u.name);
      setDisplayEmail(u.email);
      setAvatarInitials(getInitials(u.name));
      profile.reset({ firstName: u.name.split(" ")[0], lastName: u.name.split(" ").slice(1).join(" "), email: u.email });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const TABS = [{ key: "profile" as const, label: "Profile" }, { key: "security" as const, label: "Security" }];

  return (
    <PageShell className="max-w-2xl">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Profile</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your personal information and security</p>
      </div>

      <div className="rounded-xl border border-border bg-white p-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xl font-bold">{avatarInitials}</div>
            <button className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-primary-600 text-white hover:bg-primary-700">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
            </button>
          </div>
          <div>
            <p className="font-semibold text-foreground">{displayName || "Your name"}</p>
            <p className="text-sm text-muted-foreground">{displayEmail}</p>
            {role && <span className="mt-1 inline-block rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700 capitalize">{role}</span>}
          </div>
        </div>
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-muted p-1 w-fit">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={cn("rounded-lg px-4 py-2 text-sm font-medium transition-colors", tab === t.key ? "bg-white text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground")}>{t.label}</button>
        ))}
      </div>

      {tab === "profile" && (
        <div className="rounded-xl border border-border bg-white p-6">
          <h3 className="font-semibold mb-5">Personal Information</h3>
          <form onSubmit={profile.handleSubmit(async (data) => {
            try {
              const res = await api.patch("/api/users/profile", data);
              sessionStorage.setItem("user", JSON.stringify(res.data));
              setDisplayName(res.data.name);
              setDisplayEmail(res.data.email);
              setAvatarInitials(getInitials(res.data.name));
              toast.success("Profile updated", "Your personal information was saved.");
            } catch {
              toast.error("Save failed", "Could not update your profile. Try again.");
            }
          })} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label-field">First name</label><input {...profile.register("firstName", { required: true })} className="input-field" /></div>
              <div><label className="label-field">Last name</label><input {...profile.register("lastName", { required: true })} className="input-field" /></div>
            </div>
            <div><label className="label-field">Email address</label><input type="email" {...profile.register("email", { required: true })} className="input-field" /></div>
            <div className="flex justify-end pt-2">
              <button type="submit" className="btn-primary">Save changes</button>
            </div>
          </form>
        </div>
      )}

      {tab === "security" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-white p-6">
            <h3 className="font-semibold mb-5">Change Password</h3>
            <form onSubmit={password.handleSubmit(async (data) => {
              try {
                await api.post("/api/users/change-password", { currentPassword: data.currentPassword, newPassword: data.newPassword });
                password.reset();
                toast.success("Password updated", "Your new password is now active.");
              } catch {
                toast.error("Password not changed", "Check your current password and try again.");
              }
            })} className="space-y-4">
              <div><label className="label-field">Current password</label><input type="password" {...password.register("currentPassword", { required: true })} className="input-field" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label-field">New password</label><input type="password" {...password.register("newPassword", { required: true, minLength: 8 })} className="input-field" /></div>
                <div><label className="label-field">Confirm password</label><input type="password" {...password.register("confirmPassword", { validate: (v) => v === password.watch("newPassword") || "No match" })} className="input-field" /></div>
              </div>
              <div className="flex justify-end pt-1">
                <button type="submit" className="btn-primary">Update password</button>
              </div>
            </form>
          </div>
          <div className="rounded-xl border border-border bg-white p-6">
            <h3 className="font-semibold mb-4">Active Sessions</h3>
            <div className="space-y-3">
              {[
                { device: "Chrome on Windows", location: "Nairobi, KE", current: true, time: "Now" },
                { device: "Safari on iPhone", location: "Nairobi, KE", current: false, time: "2 days ago" },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-border p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                      <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" /></svg>
                    </div>
                    <div><p className="text-sm font-medium">{s.device}</p><p className="text-xs text-muted-foreground">{s.location} · {s.time}</p></div>
                  </div>
                  {s.current ? <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700 border border-green-200">Current</span> : <button className="text-xs font-medium text-destructive hover:underline">Revoke</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
