import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import BrandLogo from "@/components/BrandLogo";
import DashboardPreview from "@/components/DashboardPreview";
import { TrustedBrandLogo } from "@/components/landing/TrustedBrandLogo";
import MarqueeRow from "@/components/ui/MarqueeRow";
import { images, teamPhotos, trustedBrands } from "@/lib/assets";
import { cn } from "@/lib/utils";

const FEATURES = [
  { title: "Fire Extinguisher Registry", desc: "Register, update, and track every unit by serial number, location, type, size, and expiry date.", image: images.extinguisher },
  { title: "Secure Email Verification", desc: "Every account is verified via a one-time code sent to your inbox before access is granted.", image: images.background },
  { title: "Role-Based Access", desc: "Admin, Inspector, and User roles control who can manage inventory, inspections, and reports.", image: images.usage },
  { title: "Live Activity Log", desc: "See a timestamped record of inspections, maintenance, and compliance actions across your facilities.", image: images.types },
  { title: "Profile & Security", desc: "Update your profile, change password, and manage account security from a dedicated settings area.", image: images.background },
  { title: "Search and Export", desc: "Filter extinguishers instantly and export inventory, inspection, and compliance reports as PDF or CSV.", image: images.types },
];

const STATS = [
  { value: "500+", label: "Extinguishers tracked" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "< 100ms", label: "Avg API response" },
  { value: "256-bit", label: "Encryption standard" },
];

/** Seconds per loop — higher value = slower scroll */
const MARQUEE_DURATION = 72;

const USE_CASES = [
  { title: "Facility managers", desc: "Track every extinguisher across buildings with one live inventory and compliance dashboard." },
  { title: "Safety inspectors", desc: "Schedule inspections, log maintenance, and complete work orders without spreadsheets." },
  { title: "Enterprise compliance", desc: "Monitor expirations, overdue inspections, and export audit-ready reports for regulators." },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Create an account", desc: "Sign up with your email. A one-time code confirms your identity before you enter the dashboard." },
  { step: "02", title: "Register your inventory", desc: "Add fire extinguishers, assign locations, and set inspection schedules from a clean interface." },
  { step: "03", title: "Stay compliant", desc: "Track inspections, log maintenance, monitor expirations, and export reports at any time." },
];

const TESTIMONIALS = [
  { quote: "FSM replaced three spreadsheets for our safety team. We finally have one source of truth for every extinguisher on site.", name: "Cyusa Delin", role: "Safety Lead, TZW LTD", image: teamPhotos.cyusaDelin },
  { quote: "The dashboard is clear and fast. Scheduling inspections and logging maintenance takes seconds, not minutes.", name: "Cyomoro Edourd", role: "Facility Manager, TZW LTD", image: teamPhotos.cyomoroEdourd },
  { quote: "Email verification and role-based access gave us confidence to roll FSM out across the whole department.", name: "Muheto Angel", role: "Operations Director, TZW LTD", image: teamPhotos.muhetoAngel },
];

const PLANS = [
  { name: "Starter", price: "Free", desc: "For small teams getting started with fire safety tracking.", features: ["Up to 50 extinguishers", "1 facility", "Email verification", "Basic reports"], cta: "Get started", highlighted: false },
  { name: "Professional", price: "$24", period: "/month", desc: "For growing teams that need full compliance tooling.", features: ["Unlimited extinguishers", "Multi-site", "Inspection scheduling", "PDF & CSV export"], cta: "Start trial", highlighted: true },
  { name: "Enterprise", price: "Custom", desc: "For organizations with advanced security and scale needs.", features: ["Unlimited everything", "SSO and audit logs", "Dedicated support", "SLA guarantee"], cta: "Contact sales", highlighted: false },
];

const FAQ = [
  { q: "Do I need a credit card to sign up?", a: "No. You can register and explore the dashboard. Payment is only required for paid plans." },
  { q: "How does email verification work?", a: "After signup, we send a 6-digit code to your email. Enter it once to confirm your account and access the dashboard." },
  { q: "Can I export compliance reports?", a: "Yes. Export inventory, inspection, compliance, and maintenance reports in PDF or CSV from the Reports page." },
  { q: "Is my data secure?", a: "All traffic is encrypted in transit. Sessions use JWT tokens, and access is controlled through role-based permissions." },
];

function TeamPhoto({ src, name, className }: { src: string; name: string; className?: string }) {
  const fallbacks = [src, teamPhotos.cyusaDelin, teamPhotos.cyomoroEdourd, teamPhotos.muhetoAngel];
  const [index, setIndex] = useState(0);

  const current = fallbacks[Math.min(index, fallbacks.length - 1)];
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2);

  if (index >= fallbacks.length) {
    return (
      <div className={cn("rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold ring-2 ring-white shadow-md", className)}>
        {initials}
      </div>
    );
  }

  return (
    <img
      src={current}
      alt={name}
      className={cn("rounded-full object-cover ring-2 ring-white shadow-md bg-muted", className)}
      onError={() => setIndex((i) => i + 1)}
    />
  );
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-foreground">
      <header className={cn(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled ? "glass-panel shadow-md shadow-primary-900/5" : "bg-white/80 backdrop-blur-md border-b border-transparent"
      )}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandLogo to="/" size="md" />
          <nav className="hidden items-center gap-8 md:flex">
            {["Features", "How it works", "Pricing", "FAQ"].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`} className="landing-nav-link">
                {item}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="md:hidden icon-btn border border-border"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                )}
              </svg>
            </button>
            <Link to="/login" className="hidden sm:inline btn-ghost">Log in</Link>
            <Link to="/signup" className="landing-btn-primary !px-4 !py-2 text-sm">Get started</Link>
          </div>
        </div>
        {menuOpen && (
          <nav className="md:hidden border-t border-border/60 bg-white/95 backdrop-blur-xl px-4 py-4 space-y-1 animate-slide-down">
            {["Features", "How it works", "Pricing", "FAQ"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/ /g, "-")}`}
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-primary-50 hover:text-primary-700 transition-all"
              >
                {item}
              </a>
            ))}
            <Link to="/login" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-primary-600">
              Log in
            </Link>
          </nav>
        )}
      </header>

      <section className="relative overflow-hidden">
        <img src={images.background} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/20 to-white/75" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary-200/80 bg-white/70 backdrop-blur-sm px-3.5 py-1.5 mb-8 animate-fade-in-up">
          <div className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping-soft rounded-full bg-primary-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-500" />
          </div>
          <span className="text-xs font-medium text-primary-700">TZW LTD — Fire Safety Platform</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-7xl leading-[1.08] drop-shadow-sm">
          Manage fire safety
          <br />
          <span className="text-gradient">from one platform</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-foreground/80 leading-relaxed drop-shadow-sm">
          FSM gives your team a single workspace to register extinguishers, schedule inspections, log maintenance, monitor compliance, and export real-time reports.
        </p>
        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link to="/signup" className="landing-btn-primary w-full sm:w-auto">Start for free</Link>
          <Link to="/login" className="landing-btn-outline w-full sm:w-auto">Sign in to dashboard</Link>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">No credit card required · Setup in under 2 minutes</p>
        <DashboardPreview />
        </div>
      </section>

      <section className="border-y border-border bg-muted">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="landing-stat">
                <p className="text-3xl font-bold text-gradient">{s.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 border-b border-border bg-gradient-to-b from-white to-muted/40 overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 mb-8">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Trusted by safety teams at
          </p>
        </div>
        <MarqueeRow duration={MARQUEE_DURATION}>
          {[...trustedBrands, ...trustedBrands].map((brand, i) => (
            <TrustedBrandLogo key={`${brand.name}-${i}`} brand={brand} />
          ))}
        </MarqueeRow>
      </section>

      <section id="features" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Everything your team needs</h2>
            <p className="mt-3 max-w-xl mx-auto text-muted-foreground">
              Purpose-built tools for fire extinguisher management, inspections, compliance, and reporting.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="landing-card group">
                <div className="relative h-44 overflow-hidden">
                  <img src={f.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-white/10 to-transparent" />
                </div>
                <div className="p-6 pt-4">
                  <h3 className="mb-2 font-semibold group-hover:text-primary-700 transition-colors">{f.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-[#f8f9fc] py-24 overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Built for how you work</h2>
          <p className="mt-3 text-muted-foreground">Whether you manage facilities, conduct inspections, or oversee compliance.</p>
        </div>
        <MarqueeRow duration={MARQUEE_DURATION}>
          {[...USE_CASES, ...USE_CASES].map((uc, i) => (
            <div key={`${uc.title}-${i}`} className="marquee-card marquee-card-md p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-600 font-bold text-sm">
                {uc.title[0]}
              </div>
              <h3 className="font-semibold mb-2">{uc.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{uc.desc}</p>
            </div>
          ))}
        </MarqueeRow>
      </section>

      <section id="extinguisher-guide" className="border-t border-border bg-[#f8f9fc] py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Kinds of fire extinguisher and usage</h2>
            <p className="mt-3 max-w-2xl mx-auto text-muted-foreground">
              Know your equipment — different extinguisher types serve different fire classes, and proper usage saves lives.
            </p>
          </div>
          <div className="grid gap-8 lg:grid-cols-2 items-stretch">
            <figure className="relative rounded-2xl overflow-hidden shadow-lg aspect-[4/3] group">
              <img src={images.usage} alt="Fire extinguisher usage in an emergency" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <figcaption className="absolute bottom-0 left-0 right-0 p-5 text-white translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-sm font-semibold">Proper usage</p>
                <p className="text-xs text-white/80 mt-0.5">Aim at the base of the fire and sweep side to side.</p>
              </figcaption>
            </figure>
            <figure className="relative rounded-2xl overflow-hidden shadow-lg aspect-[4/3] group">
              <img src={images.types} alt="Different kinds of fire extinguishers" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <figcaption className="absolute bottom-0 left-0 right-0 p-5 text-white translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-sm font-semibold">Extinguisher types</p>
                <p className="text-xs text-white/80 mt-0.5">Water, CO₂, foam, powder, and wet chemical — each for specific fire classes.</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-border py-24">
        <div className="mx-auto max-w-4xl px-6">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Up and running in minutes</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="group text-center sm:text-left">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100 text-xl font-bold text-primary-600 transition-all duration-300 group-hover:bg-primary-600 group-hover:text-white group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary-600/25">
                  {item.step}
                </div>
                <h3 className="mb-2 font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted py-24 overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 mb-10 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What teams are saying</h2>
        </div>
        <MarqueeRow duration={MARQUEE_DURATION}>
          {[...TESTIMONIALS, ...TESTIMONIALS].map((t, i) => (
            <blockquote
              key={`${t.name}-${i}`}
              className="marquee-card marquee-card-lg p-6 flex flex-col min-h-[220px]"
            >
              <div className="flex items-center gap-3 mb-4">
                <TeamPhoto src={t.image} name={t.name} className="h-14 w-14 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed flex-1 text-foreground/90">&ldquo;{t.quote}&rdquo;</p>
            </blockquote>
          ))}
        </MarqueeRow>
      </section>

      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Simple, transparent pricing</h2>
            <p className="mt-3 text-muted-foreground">Start free. Upgrade when your team grows.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={cn("pricing-card", plan.highlighted && "pricing-card-highlight")}
              >
                {plan.highlighted && (
                  <span className="mb-3 inline-block rounded-full bg-primary-600 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Most popular</span>
                )}
                <h3 className="font-semibold text-lg">{plan.name}</h3>
                <p className="mt-2 text-4xl font-bold tracking-tight">
                  {plan.price}
                  {plan.period && <span className="text-base font-normal text-muted-foreground">{plan.period}</span>}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{plan.desc}</p>
                <ul className="mt-6 space-y-3 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600">
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/signup" className={cn("mt-6 block text-center", plan.highlighted ? "btn-primary w-full" : "btn-secondary w-full")}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-border bg-muted py-24">
        <div className="mx-auto max-w-2xl px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {FAQ.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={item.q} className="landing-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-primary-50/30"
                    aria-expanded={isOpen}
                  >
                    <span className="font-semibold text-foreground pr-2">{item.q}</span>
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-muted-foreground transition-all duration-200",
                        isOpen && "rotate-180 border-primary-200 bg-primary-50 text-primary-600"
                      )}
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                      </svg>
                    </span>
                  </button>
                  <div
                    className={cn(
                      "grid transition-all duration-300 ease-out",
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-4">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Start managing smarter</h2>
          <p className="mt-4 text-muted-foreground">Join teams who use FSM to keep fire safety operations in one place.</p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link to="/signup" className="landing-btn-primary w-full sm:w-auto">Create free account</Link>
            <Link to="/login" className="landing-btn-outline w-full sm:w-auto">Sign in</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-[#f8f9fc]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <BrandLogo to="/" size="md" />
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-xs">
                Fire Extinguisher Management for TZW LTD — inventory, inspections, compliance, and reporting in one platform.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Product</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a></li>
                <li><a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><Link to="/signup" className="hover:text-foreground transition-colors">Get started</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Account</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><Link to="/login" className="hover:text-foreground transition-colors">Sign in</Link></li>
                <li><Link to="/signup" className="hover:text-foreground transition-colors">Create account</Link></li>
                <li><Link to="/forgot-password" className="hover:text-foreground transition-colors">Forgot password</Link></li>
                <li><a href="#faq" className="hover:text-foreground transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Developers</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li><a href="http://localhost:3001/api/docs" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">API documentation (Swagger)</a></li>
                <li><a href="http://localhost:3001/health" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">API health check</a></li>
              </ul>
              <p className="mt-4 text-sm font-semibold text-foreground">Contact</p>
              <p className="mt-2 text-sm text-muted-foreground">TZW LTD · Fire Safety Operations</p>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-border flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">{new Date().getFullYear()} TZW LTD. All rights reserved.</p>
            <div className="flex flex-wrap gap-5 text-xs text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <a href="mailto:support@tzw.ltd" className="hover:text-foreground transition-colors">support@tzw.ltd</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
