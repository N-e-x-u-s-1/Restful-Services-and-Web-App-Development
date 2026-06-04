import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { useAppToast } from "@/context/ToastProvider";
import { setAuthFlash } from "@/lib/auth-flash";
import { cn } from "@/lib/utils";

export default function ResetPasswordPage() {
  const toast = useAppToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<{ password: string; confirmPassword: string }>();
  const password = watch("password");

  const onInvalid = () => {
    toast.error("Check the form", "Enter a matching password of at least 8 characters.");
  };

  const onSubmit = async (data: { password: string }) => {
    if (!token) {
      toast.error("Invalid link", "Request a new password reset link.");
      return;
    }
    try {
      await api.post("/api/auth/reset-password", { token, password: data.password });
      setAuthFlash({ type: "success", title: "Password updated", message: "Sign in with your new password." });
      navigate("/login", { replace: true });
    } catch {
      toast.error("Reset failed", "This link may be expired. Request a new one.");
    }
  };

  if (!token) {
    return (
      <div className="animate-slide-up text-center auth-card">
        <p className="text-destructive text-sm">Invalid or missing reset link.</p>
        <Link to="/forgot-password" className="mt-4 inline-block link-action text-sm">Request a new link</Link>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      <div className="auth-card">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Set new password</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Choose a strong password for your FSM account.</p>
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="mt-6 space-y-4">
          <div>
            <label className="label-field">New password</label>
            <input type="password" placeholder="Min. 8 characters" {...register("password", { required: true, minLength: 8 })} className={cn("input-field", errors.password && "input-field-error")} />
          </div>
          <div>
            <label className="label-field">Confirm password</label>
            <input type="password" placeholder="Re-enter password" {...register("confirmPassword", { required: true, validate: (v) => v === password || "Passwords do not match" })} className={cn("input-field", errors.confirmPassword && "input-field-error")} />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">Update password</button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">Sign in</Link>
      </p>
    </div>
  );
}
