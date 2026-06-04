import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { isMockAuth } from "@/lib/auth-session";
import { useAppToast } from "@/context/ToastProvider";
import { setAuthFlash } from "@/lib/auth-flash";
import { cn } from "@/lib/utils";

interface SignupForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function SignupPage() {
  const toast = useAppToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<SignupForm>();
  const password = watch("password");

  const onInvalid = () => {
    toast.error("Check the form", "Fill in all required fields correctly.");
  };

  const onSubmit = async (data: SignupForm) => {
    if (isMockAuth()) {
      await new Promise((r) => setTimeout(r, 400));
      sessionStorage.setItem("pending_email", data.email);
      sessionStorage.setItem("pending_name", `${data.firstName} ${data.lastName}`);
      setAuthFlash({ type: "success", title: "Account created successfully!", message: "Check your email for the 6-digit verification code." });
      navigate("/verify-email", { replace: true });
      return;
    }
    try {
      await api.post("/api/auth/register", {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      });
      sessionStorage.setItem("pending_email", data.email);
      sessionStorage.setItem("pending_name", `${data.firstName} ${data.lastName}`);
      setAuthFlash({ type: "success", title: "Account created successfully!", message: "Check your email for the 6-digit verification code." });
      navigate("/verify-email", { replace: true });
    } catch {
      toast.error("Registration failed", "This email may already be in use. Try signing in instead.");
    }
  };

  return (
    <div className="animate-slide-up">
      <div className="auth-card">
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Create your account</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Get started with FSM for TZW LTD</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">First name</label>
              <input {...register("firstName", { required: "First name is required." })} className={cn("input-field", errors.firstName && "input-field-error")} />
            </div>
            <div>
              <label className="label-field">Last name</label>
              <input {...register("lastName", { required: "Last name is required." })} className={cn("input-field", errors.lastName && "input-field-error")} />
            </div>
          </div>
          <div>
            <label className="label-field">Email address</label>
            <input type="email" placeholder="you@company.com" {...register("email", { required: "Email is required.", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email." } })} className={cn("input-field", errors.email && "input-field-error")} />
          </div>
          <div>
            <label className="label-field">Password</label>
            <div className="relative">
              <input type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" {...register("password", { required: true, minLength: { value: 8, message: "Min. 8 characters." } })} className={cn("input-field pr-11", errors.password && "input-field-error")} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="icon-btn absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </button>
            </div>
          </div>
          <div>
            <label className="label-field">Confirm password</label>
            <input type="password" {...register("confirmPassword", { required: true, validate: (v) => v === password || "Passwords do not match." })} className={cn("input-field", errors.confirmPassword && "input-field-error")} />
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-muted-foreground">
          By signing up you agree to our <a href="#" className="link-action">Terms</a> and <a href="#" className="link-action">Privacy Policy</a>.
        </p>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">Sign in</Link>
      </p>
    </div>
  );
}
