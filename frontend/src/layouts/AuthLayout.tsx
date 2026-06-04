import { useEffect } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import { images } from "@/lib/assets";
import { isAuthenticated } from "@/lib/auth-session";

export default function AuthLayout() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) navigate("/dashboard", { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f8f9fc]">
      <div className="relative hidden lg:flex lg:w-[45%] xl:w-1/2 flex-col justify-between overflow-hidden">
        <img src={images.background} alt="" className="absolute inset-0 h-full w-full object-cover scale-105" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 via-primary-800/80 to-primary-950/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.08),transparent_50%)]" />

        <div className="relative z-10 p-8 animate-fade-in-up">
          <BrandLogo to="/" showText size="lg" className="[&_span]:text-white [&_div]:ring-white/20 hover:opacity-90 transition-opacity" />
        </div>

        <div className="relative z-10 p-8 space-y-5 animate-fade-in-up stagger-2 opacity-0 [animation-fill-mode:forwards]">
          <img
            src={images.extinguisher}
            alt="Fire extinguisher"
            className="h-44 w-44 rounded-2xl object-cover ring-4 ring-white/20 shadow-2xl animate-float"
          />
          <h2 className="text-2xl font-bold text-white max-w-sm leading-tight">
            Fire safety management for TZW LTD facilities
          </h2>
          <p className="text-sm text-primary-100/90 max-w-md leading-relaxed">
            Track inventory, schedule inspections, log maintenance, and stay compliant — all from one secure platform.
          </p>
          <div className="flex gap-6 pt-2">
            {[
              { value: "500+", label: "Units tracked" },
              { value: "99.9%", label: "Uptime" },
              { value: "256-bit", label: "Encryption" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-lg font-bold text-white">{s.value}</p>
                <p className="text-xs text-primary-200/80">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 p-8 text-xs text-primary-200/70">© TZW LTD · FSM Platform</div>
      </div>

      <div className="flex flex-1 flex-col min-h-screen">
        <header className="px-6 py-5 lg:hidden glass-panel">
          <BrandLogo to="/" />
        </header>
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-8 lg:pt-16">
          <div className="w-full max-w-[420px]">
            <Outlet />
          </div>
        </main>
        <p className="pb-6 text-center text-xs text-muted-foreground lg:hidden">
          <Link to="/" className="hover:text-primary-600 transition-colors">Back to home</Link>
        </p>
      </div>
    </div>
  );
}
