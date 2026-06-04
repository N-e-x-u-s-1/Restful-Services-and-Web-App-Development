import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import api from "@/lib/api";
import { isMockAuth, setSession, type AppUser } from "@/lib/auth-session";
import { useAppToast } from "@/context/ToastProvider";
import { setAuthFlash } from "@/lib/auth-flash";
import { cn } from "@/lib/utils";

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const toast = useAppToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const onInvalid = () => {
    toast.error("Check the form", "Enter a valid email and password.");
  };

  const onSubmit = async (data: LoginForm) => {
    if (isMockAuth()) {
      await new Promise((r) => setTimeout(r, 400));
      const name = data.email.split("@")[0].replace(/\./g, " ");
      setSession({ id: "mock-user", name: name.charAt(0).toUpperCase() + name.slice(1), email: data.email });
      setAuthFlash({ type: "welcome", title: "Welcome back!", message: "You have signed in successfully." });
      navigate("/dashboard", { replace: true });
      return;
    }
    try {
      const res = await api.post<{ token: string; user: AppUser }>("/api/auth/login", data);
      setSession(res.data.user, res.data.token);
      const firstName = res.data.user.name?.split(" ")[0] || "there";
      setAuthFlash({ type: "welcome", title: "Welcome back!", message: `Good to see you again, ${firstName}.` });
      navigate("/dashboard", { replace: true });
    } catch {
      toast.error("Sign in failed", "Invalid email or password. Please try again.");
    }
  };

  return (
    <div className="animate-slide-up">
      <div className="auth-card">
        <div className="mb-7">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Sign in to TZW LTD Fire Safety Management</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="label-field">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              {...register("email", {
                required: "Email is required.",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email." },
              })}
              className={cn("input-field", errors.email && "input-field-error")}
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="password" className="label-field mb-0">Password</label>
              <Link to="/forgot-password" className="link-action">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                {...register("password", { required: "Password is required." })}
                className={cn("input-field pr-11", errors.password && "input-field-error")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="icon-btn absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">Sign up for free</Link>
      </p>
    </div>
  );
}
