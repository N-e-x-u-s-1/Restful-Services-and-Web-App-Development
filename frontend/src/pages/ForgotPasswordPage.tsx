import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { isAxiosError } from "axios";
import api from "@/lib/api";
import { useAppToast } from "@/context/ToastProvider";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const toast = useAppToast();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>();

  const onInvalid = () => {
    toast.error("Check the form", "Enter a valid email address.");
  };

  const onSubmit = async (data: { email: string }) => {
    try {
      await api.post("/api/auth/forgot-password", data);
      setSent(true);
      toast.info("Reset email sent", "If an account exists, check your inbox and spam folder.");
    } catch (err) {
      const msg = isAxiosError(err) ? err.response?.data?.message : null;
      toast.error("Could not send email", msg || "Try again later.");
    }
  };

  return (
    <div className="animate-slide-up">
      <div className="auth-card">
        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 ring-4 ring-primary-100">
            <svg className="h-7 w-7 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl font-bold text-foreground text-center tracking-tight">Reset password</h1>
        <p className="mt-1.5 text-sm text-muted-foreground text-center">Enter your email and we will send a reset link via FSM.</p>
        {sent ? (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 animate-scale-in">
            <p className="text-sm text-green-800">If an account exists for that email, a reset link has been sent. Check your inbox and spam folder.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label-field">Email</label>
              <input id="email" type="email" placeholder="you@company.com" {...register("email", { required: "Email is required." })} className={cn("input-field", errors.email && "input-field-error")} />
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? "Sending..." : "Send reset link"}
            </button>
          </form>
        )}
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">Back to sign in</Link>
      </p>
    </div>
  );
}
