import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { isMockAuth, setSession } from "@/lib/auth-session";
import { useAppToast } from "@/context/ToastProvider";
import { setAuthFlash } from "@/lib/auth-flash";
import { cn } from "@/lib/utils";
export default function VerifyEmailPage() {
  const toast = useAppToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const stored = sessionStorage.getItem("pending_email") ?? "";
    if (!stored) { navigate("/signup", { replace: true }); return; }
    setEmail(stored);
  }, [navigate]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((v) => v - 1), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  const verifyOtp = async (code: string) => {
    if (code.length !== 6) return;
    setLoading(true);
    if (isMockAuth()) {
      await new Promise((r) => setTimeout(r, 500));
      const name = sessionStorage.getItem("pending_name") ?? email;
      setSession({ id: "mock-user", name, email });
      sessionStorage.removeItem("pending_email");
      sessionStorage.removeItem("pending_name");
      setAuthFlash({ type: "success", title: "Email verified!", message: "Your account is ready. Welcome to FSM." });
      navigate("/dashboard", { replace: true });
      setLoading(false);
      return;
    }
    try {
      const res = await api.post("/api/auth/verify-email", { email, otp: code });
      setSession(res.data.user, res.data.token);
      sessionStorage.removeItem("pending_email");
      sessionStorage.removeItem("pending_name");
      setAuthFlash({ type: "success", title: "Email verified!", message: "Your account is ready. Welcome to FSM." });
      navigate("/dashboard", { replace: true });
    } catch {
      toast.error("Verification failed", "Invalid or expired code. Please try again.");
      setOtp(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (index: number, value: string) => {
    if (!/^[0-9]?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
    if (next.every((d) => d !== "")) verifyOtp(next.join(""));
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const maskedEmail = email ? email.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => a + "*".repeat(b.length) + c) : "";

  return (
    <div className="animate-slide-up">
      <div className="auth-card">
        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 ring-4 ring-primary-100 animate-float">
            <svg className="h-7 w-7 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          </div>
        </div>
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Check your email</h1>
          <p className="mt-2 text-sm text-muted-foreground">We sent a 6-digit code to</p>
          {email && <p className="mt-0.5 text-sm font-semibold text-foreground">{maskedEmail}</p>}
        </div>
        <div className="flex justify-center gap-2.5 mb-6">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              disabled={loading}
              className={cn(
                "h-12 w-11 rounded-xl border text-center text-lg font-bold transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-primary-500/20 disabled:opacity-50",
                digit ? "border-primary-400 bg-primary-50 scale-105 shadow-sm shadow-primary-500/10" : "border-border hover:border-primary-200"
              )}
            />
          ))}
        </div>
        {loading && (
          <div className="flex justify-center mb-4">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
          </div>
        )}
        <button
          type="button"
          onClick={() => { const c = otp.join(""); if (c.length === 6) verifyOtp(c); }}
          disabled={otp.join("").length < 6 || loading}
          className="btn-primary w-full"
        >
          Verify email
        </button>
        <div className="mt-5 text-center text-sm text-muted-foreground">
          Didn&apos;t receive the code?{" "}
          {resendTimer > 0 ? (
            <span>Resend in <span className="font-semibold text-foreground tabular-nums">{resendTimer}s</span></span>
          ) : (
            <button
              type="button"
              disabled={resending}
              onClick={async () => {
                setResending(true);
                try {
                  await api.post("/api/auth/resend-otp", { email });
                  setResendTimer(60);
                  setOtp(["", "", "", "", "", ""]);
                  toast.info("Code resent", "A new verification code was sent to your email.");
                } catch {
                  toast.error("Resend failed", "Could not send a new code. Try again later.");
                } finally {
                  setResending(false);
                }
              }}
              className="link-action disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend code"}
            </button>
          )}
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Wrong email?{" "}
        <Link to="/signup" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors" onClick={() => sessionStorage.removeItem("pending_email")}>
          Go back
        </Link>
      </p>
    </div>
  );
}
