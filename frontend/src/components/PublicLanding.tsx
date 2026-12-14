import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  HelpCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  PLAN_ADDONS,
  PORTALS,
  RETAIL_CAPABILITIES,
  RETAILER_PLANS,
  VENDOR_PLANS,
} from '../data/mockRmsData';
import { HeroWeeklyAreaChart } from './AnalyticsCharts';
import { ROLE_AVATAR_MAP, RoleAvatar } from './RoleAvatar';
import type { PortalId, RetailCapability } from '../types/rms';

gsap.registerPlugin(ScrollTrigger);

interface PublicLandingProps {
  onEnterWorkspace: (portal?: PortalId) => void;
}

type GuideRoute = 'retailer' | 'single-store' | 'vendor' | 'pricing';

const GUIDE_CONTENT: Record<GuideRoute, { label: string; text: string; cta: string }> = {
  retailer: {
    label: 'I want to run a retailer',
    text: 'Choose Retailer onboarding for a multi-store or HQ business. RMS reviews the application, then activates the workspace after the selected plan is confirmed.',
    cta: 'Start retailer onboarding',
  },
  'single-store': {
    label: 'I own one store',
    text: 'Choose the Single-store owner route. You start with products, purchasing, stock receiving and POS, then can upgrade to a multi-store retailer later.',
    cta: 'Set up one store',
  },
  vendor: {
    label: 'I am a vendor or supplier',
    text: 'Partner registration is for vendors, wholesalers, manufacturers, exporters, distributors, fabric suppliers and job-work partners. Select your business type and plan during registration.',
    cta: 'Register as a partner',
  },
  pricing: {
    label: 'Show plans and pricing',
    text: 'Plans are shown openly below. You can apply directly from your selected plan; RMS reviews every request before access is activated.',
    cta: 'View pricing',
  },
};

export const PublicLanding: React.FC<PublicLandingProps> = ({ onEnterWorkspace }) => {
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideRoute, setGuideRoute] = useState<GuideRoute>('retailer');
  const [selectedCap, setSelectedCap] = useState<RetailCapability | null>(null);
  const [onboardingType, setOnboardingType] = useState<'Retailer' | 'Partner' | null>(null);
  const [selectedRetailerPlan, setSelectedRetailerPlan] = useState<'Basic' | 'Professional' | 'Enterprise'>('Professional');
  const [selectedModules, setSelectedModules] = useState<string[]>(['Inventory & stock', 'POS & billing']);
  const [signInOpen, setSignInOpen] = useState(false);
  const [loginPortalId, setLoginPortalId] = useState<PortalId>('super-admin');
  const [loginUsername, setLoginUsername] = useState('super-admin@eretailms.demo');
  const [loginPassword, setLoginPassword] = useState('demo-stage-a-pass');
  const [showPassword, setShowPassword] = useState(false);

  const selectLoginRole = (roleId: PortalId) => {
    setLoginPortalId(roleId);
    setLoginUsername(`${roleId}@eretailms.demo`);
    setLoginPassword('demo-stage-a-pass');
  };
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [kpiScore, setKpiScore] = useState(0);
  const [capFilter, setCapFilter] = useState<'ALL' | 'Store & POS' | 'Supply & Finance' | 'AI & Ops'>('ALL');
  const [capSearch, setCapSearch] = useState('');
  const [annualBilling, setAnnualBilling] = useState(false);
  const [heroTab, setHeroTab] = useState<'Overview' | 'Sales & BI' | 'Inventory ML' | 'Staff & HRMS'>('Overview');
  const [activePipelineStep, setActivePipelineStep] = useState(0);
  const landingRootRef = useRef<HTMLDivElement | null>(null);

  // GSAP + ScrollTrigger Choreography (respects prefers-reduced-motion)
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.gsap-hero-card', {
          y: 22,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          stagger: 0.12,
        });
        gsap.utils.toArray<HTMLElement>('.gsap-section').forEach((sec) => {
          gsap.from(sec, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: { trigger: sec, start: 'top 86%', once: true },
          });
        });
      }, landingRootRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  // Esc-to-close guardrail for all dialogs/drawers (Ref 05 Cat. 8)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuideOpen(false);
        setSelectedCap(null);
        setOnboardingType(null);
        setSignInOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Animated KPI counter on mount (0 -> 94.3%)
  useEffect(() => {
    let frame = 0;
    const target = 94.3;
    const steps = 28;
    const timer = window.setInterval(() => {
      frame += 1;
      setKpiScore(Number(((target * frame) / steps).toFixed(1)));
      if (frame >= steps) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, []);

  // Scroll-triggered reveal observer for .reveal-up sections
  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal-up');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  const handleOnboardingSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const bizName = String(formData.get('businessName') ?? 'Your Business');
    setSubmittedNotice(
      `Stage A Demo: ${onboardingType} request received for "${bizName}"${
        onboardingType === 'Retailer' ? ` (${selectedRetailerPlan})` : ''
      }. Status: Step 2 Business Verification.`,
    );
    setOnboardingType(null);
  };

  const integrationNodes = [
    { name: 'Shopify D2C', tag: 'OMS', color: 'bg-emerald-600 text-white' },
    { name: 'Amazon & Flipkart', tag: 'MKT', color: 'bg-[#1A2BD7] text-white' },
    { name: 'Myntra Fashion', tag: 'MKT', color: 'bg-rose-600 text-white' },
    { name: 'WhatsApp Business', tag: 'COM', color: 'bg-emerald-700 text-white' },
    { name: 'GSTN E-Invoice', tag: 'TAX', color: 'bg-[#0D0D0D] text-white' },
    { name: 'Razorpay / UPI', tag: 'PAY', color: 'bg-[#5E5CE6] text-white' },
    { name: 'Qdrant RAG', tag: 'AI', color: 'bg-[#EA5F20] text-white' },
    { name: 'Tally / GL Sync', tag: 'ERP', color: 'bg-amber-600 text-white' },
  ];

  return (
    <div ref={landingRootRef} id="top" className="min-h-screen bg-[#F8F5F3] text-[#0D0D0D]">
      {/* 1. Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-black/8 bg-[#F8F5F3]/90 backdrop-blur-md">
        <div
          role="progressbar"
          aria-label="Page reading progress"
          aria-valuenow={scrollPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-0.5 bg-[#EA5F20] transition-all duration-150"
          style={{ width: `${scrollPct}%` }}
        />
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 grid-cols-3 gap-0.5 rounded-lg bg-[#EA5F20] p-1.5 shadow-xs">
              <span className="rounded-full bg-white" />
              <span className="rounded-full bg-white/70" />
              <span className="rounded-full bg-white" />
              <span className="rounded-full bg-white/70" />
              <span className="rounded-full bg-white" />
              <span className="rounded-full bg-white/70" />
              <span className="rounded-full bg-white" />
              <span className="rounded-full bg-white/70" />
              <span className="rounded-full bg-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#0D0D0D]">eRetailMS</span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 text-sm font-medium text-[#515053] md:flex">
            <a href="#about" className="transition-colors hover:text-[#0D0D0D]">What is RMS?</a>
            <a href="#departments" className="transition-colors hover:text-[#0D0D0D]">Capabilities</a>
            <a href="#integrations" className="transition-colors hover:text-[#0D0D0D]">Integrations</a>
            <a href="#pricing" className="transition-colors hover:text-[#0D0D0D]">Pricing</a>
            <a href="#partners" className="transition-colors hover:text-[#0D0D0D]">Partners</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSignInOpen(true)}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#EA5F20] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#E92C02] sm:text-sm"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onEnterWorkspace('super-admin')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#0D0D0D] transition-colors hover:bg-zinc-50 sm:text-sm"
            >
              <span>Demo Workspace</span>
            </button>
          </div>
        </div>
      </header>

      {submittedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="animate-panel fixed bottom-5 left-5 z-50 flex max-w-md items-start gap-3 rounded-xl border border-emerald-200 bg-white p-4 text-xs text-zinc-900 shadow-xl"
        >
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="h-3.5 w-3.5" />
          </span>
          <div className="flex-1">
            <p className="font-semibold text-zinc-950">Onboarding Request Logged</p>
            <p className="mt-0.5 leading-relaxed text-zinc-600">{submittedNotice}</p>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedNotice(null)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <main>
        {/* 2. Rule-of-Thirds Hero (1/3 Copy Focal + 2/3 Hardware Showcase) */}
        <section className="bg-warm-mesh border-b border-black/8 py-14 lg:py-20">
          <div className="bg-thirds-guides mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="animate-hero-1 font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#EA5F20]">
                17 PORTALS · 11 ML MODELS · 6 GENAI ASSISTANTS
              </p>
              <h1 className="animate-hero-1 font-display mt-3 text-4xl font-bold text-[#0D0D0D] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
                All-in-One AI Retail OS for{' '}
                <span className="font-editorial italic font-normal text-[#EA5F20]">Multi-Store</span> Teams
              </h1>
              <p className="animate-hero-2 mt-4 text-base leading-relaxed text-[#515053]">
                Unify POS billing, multi-store inventory, M-Buyer procurement, double-entry finance, and predictive ML in one tenant-scoped platform.
              </p>

              <div className="animate-hero-3 mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingType('Retailer')}
                  className="btn-shine inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#EA5F20] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#E92C02]"
                >
                  <span>Start retailer onboarding</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('head-office')}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-[#0D0D0D] transition-colors hover:bg-zinc-50"
                >
                  <span>See live demo</span>
                </button>
              </div>

              <div className="mt-6 flex items-center gap-3 text-xs text-[#515053]">
                <div className="flex items-center gap-0.5 text-[#EA5F20]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <span className="font-medium text-[#0D0D0D]">100+ Retail Chains</span>
                <span>·</span>
                <span className="font-mono-num">WRITE_WITH_HITL</span>
              </div>
            </div>

            {/* Right 2/3 Power Zone: Pointer-Tracked 3D Tilt Interactive Laptop + Floating KPIs */}
            <div
              className="relative lg:col-span-7"
              style={{ perspective: '1200px' }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                setTilt({ rx: Number((-y * 5).toFixed(2)), ry: Number((x * 5).toFixed(2)) });
              }}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            >
              <div className="hero-halo pointer-events-none absolute -inset-6 -z-10 rounded-3xl" aria-hidden="true" />

              <div className="animate-float mb-4 rounded-xl bg-[#EA5F20] p-3.5 text-white shadow-lg lg:absolute lg:-right-3 lg:-top-5 lg:z-20 lg:mb-0 lg:w-52">
                <p className="font-mono-num text-[10px] uppercase tracking-wider text-white/80">Sales &amp; Forecast</p>
                <p className="mt-0.5 font-mono-num text-2xl font-bold">{kpiScore.toFixed(1)}%</p>
                <p className="text-[11px] text-white/90">Forecast Accuracy Score</p>
              </div>

              {/* MacBook-style Frame with 3D Tilt */}
              <div
                className="overflow-hidden rounded-2xl border-4 border-[#0D0D0D] bg-[#0D0D0D] shadow-2xl transition-transform duration-200 ease-out"
                style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }}
              >
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  </div>
                  <span className="font-mono-num text-[11px] text-zinc-400">app.eretailms.in · {heroTab}</span>
                  <span className="inline-flex items-center gap-1.5 font-mono-num text-[10px] text-emerald-400">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    LIVE DEMO
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12">
                  {/* Interactive Dark Sidebar inside Laptop (1/3) */}
                  <div className="hidden bg-[#0D0D0D] p-4 text-xs text-zinc-400 md:col-span-4 md:block">
                    <p className="mb-3 font-semibold text-white">eRetailMS OS</p>
                    {(['Overview', 'Sales & BI', 'Inventory ML', 'Staff & HRMS'] as const).map((nav) => (
                      <button
                        key={nav}
                        type="button"
                        onClick={() => setHeroTab(nav)}
                        className={`mb-1 flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left transition-colors ${
                          heroTab === nav ? 'bg-[#EA5F20] font-semibold text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span>{nav}</span>
                        {heroTab === nav && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </button>
                    ))}
                    <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-2.5 text-[10px] text-zinc-400">
                      <p className="font-semibold text-zinc-200">Click tabs above</p>
                      <p className="mt-0.5">Preview live modules</p>
                    </div>
                  </div>

                  {/* White Dashboard Canvas inside Laptop (2/3) */}
                  <div className="bg-white p-5 md:col-span-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                      <div>
                        <p className="text-sm font-semibold text-[#0D0D0D]">
                          {heroTab === 'Overview'
                            ? 'Executive Retail Overview'
                            : heroTab === 'Sales & BI'
                              ? 'Sales & Standardized KPIs'
                              : heroTab === 'Inventory ML'
                                ? 'ML Demand & FEFO Policy'
                                : 'Staff Roster & Attendance'}
                        </p>
                        <p className="text-[11px] text-[#515053]">Acme Apparel Retail · 42 Stores</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onEnterWorkspace(
                            heroTab === 'Inventory ML'
                              ? 'inventory'
                              : heroTab === 'Staff & HRMS'
                                ? 'staff-management'
                                : 'head-office',
                          )
                        }
                        className="rounded-md bg-[#EA5F20] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#E92C02]"
                      >
                        Open {heroTab} →
                      </button>
                    </div>

                    {heroTab === 'Overview' && (
                      <div className="gsap-hero-card mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-lg border border-zinc-200 p-3 sm:col-span-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0D0D0D]">Sales Analytics (Weekly)</span>
                            <span className="font-mono-num font-bold text-[#EA5F20]">₹14.82L</span>
                          </div>
                          <div className="mt-2">
                            <HeroWeeklyAreaChart
                              data={[
                                { day: 'Mon', sales: 142, target: 150 },
                                { day: 'Tue', sales: 158, target: 150 },
                                { day: 'Wed', sales: 169, target: 160 },
                                { day: 'Thu', sales: 154, target: 160 },
                                { day: 'Fri', sales: 212, target: 190 },
                                { day: 'Sat', sales: 268, target: 240 },
                                { day: 'Sun', sales: 245, target: 230 },
                              ]}
                            />
                          </div>
                        </div>
                        <div className="rounded-lg bg-[#EA5F20] p-3.5 text-white">
                          <p className="text-[11px] text-white/80">Store Score</p>
                          <p className="mt-1.5 font-mono-num text-2xl font-bold">95.6%</p>
                          <p className="mt-1.5 text-[11px] text-white/90">80% Healthy Stock</p>
                        </div>
                      </div>
                    )}

                    {heroTab === 'Sales & BI' && (
                      <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
                        <div className="rounded-lg border border-zinc-200 p-3">
                          <p className="text-[10px] text-[#515053]">Net Sales</p>
                          <p className="mt-1 font-mono-num text-lg font-bold text-emerald-700">₹13.10L</p>
                        </div>
                        <div className="rounded-lg border border-zinc-200 p-3">
                          <p className="text-[10px] text-[#515053]">Gross Margin</p>
                          <p className="mt-1 font-mono-num text-lg font-bold text-[#0D0D0D]">39.0%</p>
                        </div>
                        <div className="rounded-lg border border-zinc-200 p-3">
                          <p className="text-[10px] text-[#515053]">GMROI</p>
                          <p className="mt-1 font-mono-num text-lg font-bold text-[#EA5F20]">3.1x</p>
                        </div>
                        <div className="col-span-3 rounded-lg bg-[#F8F5F3] p-3 font-mono-num text-[11px] text-[#515053]">
                          UPI 46% · Card 31% · Cash 18% · Credit Note 5%
                        </div>
                      </div>
                    )}

                    {heroTab === 'Inventory ML' && (
                      <div className="mt-4 space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-2.5">
                          <span className="font-semibold text-[#0D0D0D]">SKU-205 · Slim Chino</span>
                          <span className="rounded bg-rose-50 px-2 py-0.5 font-mono-num text-[10px] font-bold text-rose-700">High Stockout Risk (+25 pcs)</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-2.5">
                          <span className="font-semibold text-[#0D0D0D]">FMCG-801 · Green Tea (FEFO)</span>
                          <span className="rounded bg-amber-50 px-2 py-0.5 font-mono-num text-[10px] font-bold text-amber-800">27d Expiry · Priority Pick</span>
                        </div>
                      </div>
                    )}

                    {heroTab === 'Staff & HRMS' && (
                      <div className="mt-4 space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-2.5">
                          <span className="font-semibold text-[#0D0D0D]">Rahul Dey · Store Manager</span>
                          <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono-num text-[10px] font-bold text-emerald-700">Checked In · 87% Target</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-2.5">
                          <span className="font-semibold text-[#0D0D0D]">Aarti Singh · Senior Cashier</span>
                          <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono-num text-[10px] font-bold text-emerald-700">Shift #1 Open · ₹13.2K</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Infinite Motion Marquee Strip */}
        <div className="marquee-wrap overflow-hidden border-b border-[#EA5F20]/15 bg-white/85 py-3.5 text-[#0D0D0D] backdrop-blur-sm">
          <div className="animate-marquee font-mono-num text-[11px] font-medium tracking-[0.12em]">
            {[0, 1].map((track) => (
              <div
                key={track}
                aria-hidden={track === 1 ? 'true' : undefined}
                className="flex shrink-0 items-center gap-10 pr-10"
              >
                {[
                  'GARMENTS & APPAREL MATRIX',
                  'FMCG & FEFO EXPIRY',
                  'COSMETICS & BATCH',
                  'GST E-INVOICE & E-WAY',
                  'OFFLINE-FIRST POS',
                  '11 PREDICTIVE ML MODELS',
                  '6 GENAI RAG ASSISTANTS',
                  'STAFF & HRMS ROSTER',
                  'SOP STORE COMPLIANCE',
                ].map((item) => (
                  <span key={`${track}-${item}`} className="inline-flex shrink-0 items-center gap-3 whitespace-nowrap">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#EA5F20]" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 3. Rule-of-Thirds Editorial Value Proposition (1/3 Label + 2/3 Statement) */}
        <section id="about" className="gsap-section reveal-up mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-4">
            <p className="font-mono-num text-xs font-semibold uppercase tracking-widest text-[#EA5F20]">
              WHAT IS eRetailMS?
            </p>
            <p className="mt-2 text-xs text-[#515053]">
              Built on a 1/3 : 2/3 operational architecture — unified data at the core, role-scoped execution at every store.
            </p>
          </div>
          <div className="lg:col-span-8 space-y-8">
            <h2 className="font-display text-2xl font-semibold leading-snug text-[#0D0D0D] sm:text-3xl lg:text-4xl">
              We help retail chains reduce operational complexity and connect stores, warehouses, and{' '}
              <span className="font-editorial italic inline-flex items-center gap-1.5 rounded-full bg-[#EA5F20]/15 px-4 py-0.5 text-[#EA5F20]">
                <Store className="h-5 w-5" />
                <span>Retail Teams</span>
              </span>{' '}
              in one intelligent source of truth.
            </h2>

            {/* Interactive 4-Step Retail OS Pipeline */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              {[
                { step: '01', title: 'Configure HQ & Stores', detail: 'Multi-tenant org, GSTIN, warehouses, and Apparel/FMCG/Cosmetics policies.' },
                { step: '02', title: 'Assign Role Teams', detail: 'JWT + RBAC across 17 portals with store-level isolation and MFA.' },
                { step: '03', title: 'Run POS & 3-Way Match', detail: 'Offline-first billing, FEFO picking, GRN/GRC, and automated GL journals.' },
                { step: '04', title: 'Scale with AI & HITL', detail: '11 ML models + 6 RAG assistants recommending POs with human approval.' },
              ].map((p, idx) => (
                <button
                  key={p.step}
                  type="button"
                  onClick={() => setActivePipelineStep(idx)}
                  className={`rounded-xl border p-4 text-left transition-all ${
                    activePipelineStep === idx
                      ? 'border-[#EA5F20] bg-white shadow-md'
                      : 'border-black/8 bg-white/60 hover:bg-white'
                  }`}
                >
                  <span className="font-mono-num text-xs font-bold text-[#EA5F20]">{p.step}</span>
                  <p className="mt-1.5 text-xs font-semibold text-[#0D0D0D]">{p.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#515053]">{p.detail}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Capabilities & Live Workflow Status Cards */}
        <section id="departments" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#EA5F20]">
                12 CORE MODULES + 17 PORTALS
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0D0D0D] sm:text-3xl">
                Every retail department, natively connected.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterWorkspace('super-admin')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#0D0D0D] hover:bg-zinc-50"
            >
              <span>View all 17 portals</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Filter Chips + Live Search (Ref 01 Cat. 5) */}
          {(() => {
            const groupOf = (code: string): 'Store & POS' | 'Supply & Finance' | 'AI & Ops' => {
              if (['05', '09', '10'].includes(code)) return 'Store & POS';
              if (['02', '03', '04', '07'].includes(code)) return 'Supply & Finance';
              return 'AI & Ops';
            };
            const visibleCaps = RETAIL_CAPABILITIES.filter(
              (c) =>
                (capFilter === 'ALL' || groupOf(c.code) === capFilter) &&
                (c.title.toLowerCase().includes(capSearch.toLowerCase()) ||
                  c.description.toLowerCase().includes(capSearch.toLowerCase())),
            );
            return (
              <>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/8 bg-white p-3">
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter capabilities">
                    {(['ALL', 'Store & POS', 'Supply & Finance', 'AI & Ops'] as const).map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={capFilter === chip}
                        onClick={() => setCapFilter(chip)}
                        className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          capFilter === chip
                            ? 'bg-[#EA5F20] text-white'
                            : 'bg-[#F8F5F3] text-[#515053] hover:text-[#0D0D0D]'
                        }`}
                      >
                        {chip === 'ALL' ? 'All Modules (12)' : chip}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
                      <input
                        type="search"
                        aria-label="Search retail capabilities"
                        placeholder="Search modules..."
                        value={capSearch}
                        onChange={(e) => setCapSearch(e.target.value)}
                        className="h-9 w-48 rounded-lg border border-black/10 bg-[#F8F5F3] pl-8 pr-3 text-xs text-[#0D0D0D] focus:border-[#EA5F20] focus:outline-none"
                      />
                    </div>
                    <span aria-live="polite" className="font-mono-num text-[11px] text-[#515053]">
                      {visibleCaps.length} shown
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleCaps.map((cap, idx) => (
                    <div
                      key={cap.code}
                      className="reveal-up is-visible card-lift flex flex-col justify-between rounded-xl border border-black/8 bg-white p-5"
                      style={{ transitionDelay: `${(idx % 3) * 70}ms` }}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono-num text-xs font-bold text-[#EA5F20]">MOD {cap.code}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono-num text-[10px] font-semibold ${
                              idx % 2 === 0
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {idx % 2 === 0 ? 'Done · Live' : 'Active · HITL'}
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-base font-semibold text-[#0D0D0D]">{cap.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#515053]">{cap.description}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                        <span className="truncate font-mono-num text-[11px] text-[#515053]">{cap.screens[0]}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedCap(cap)}
                          className="shrink-0 rounded-full border border-black/15 px-3 py-1 text-xs font-semibold text-[#0D0D0D] transition-colors hover:border-[#EA5F20] hover:bg-[#EA5F20] hover:text-white"
                        >
                          Learn More
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </section>

        {/* 5. Rule-of-Thirds Integrations Hub (1/3 Copy + 2/3 Grid) */}
        <section id="integrations" className="gsap-section bg-warm-mesh border-y border-black/8 py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#EA5F20]">
                ECOSYSTEM CONNECTIVITY
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0D0D0D] sm:text-3xl">
                Connect marketplaces, GST, payments &amp; WhatsApp
              </h2>
              <p className="mt-2 text-sm text-[#515053]">
                Unified ATP inventory and automated accounting sync with India&apos;s leading retail channels.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-8">
              {integrationNodes.map((node, idx) => (
                <div
                  key={node.name}
                  className="reveal-up card-lift flex items-center gap-3 rounded-xl border border-black/8 bg-white p-3.5 text-left"
                  style={{ transitionDelay: `${(idx % 4) * 60}ms` }}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono-num text-[11px] font-bold ${node.color}`}>
                    {node.tag}
                  </span>
                  <span className="text-xs font-semibold text-[#0D0D0D]">{node.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Mid-Page Orange Demo Banner */}
        <section className="bg-orange-band py-14 text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI-Native Retail Operations</span>
              </div>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                All-in-One Powerful Retail Tools with eRetailMS
              </h2>
              <p className="mt-3 max-w-xl text-sm text-white/90">
                Approve ML-recommended POs, track store SOP compliance, reconcile POS shifts, and chat with 6 role-scoped RAG assistants.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setOnboardingType('Retailer')}
                  className="min-h-[44px] rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#EA5F20] hover:bg-zinc-100"
                >
                  Get started for free
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('super-admin')}
                  className="min-h-[44px] rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  View product demo
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/20 bg-white/15 p-5 backdrop-blur-md lg:col-span-5">
              <div className="flex items-center justify-between border-b border-white/20 pb-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Calendar className="h-4 w-4" />
                  Upcoming Store &amp; HITL Actions
                </span>
                <span className="font-mono-num text-[11px] text-white/80">LIVE</span>
              </div>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="rounded-lg bg-white/15 p-3">
                  <p className="font-semibold">PO-2041 · Apex Textiles (400 pcs)</p>
                  <p className="mt-0.5 text-white/80">M-Buyer HITL Approval · 94% ML Confidence</p>
                </div>
                <div className="rounded-lg bg-white/15 p-3">
                  <p className="font-semibold">Store A Opening SOP &amp; Cash Float</p>
                  <p className="mt-0.5 text-white/80">Supervisor Verification · 09:30 AM</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6B. Rating Summary & Result Metrics Social Proof (Ref 05 Cat. 7) */}
        <section className="border-b border-black/8 bg-white py-14">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-1 text-[#EA5F20]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-4 w-4 fill-current" />
                ))}
                <span className="ml-2 font-mono-num text-sm font-bold text-[#0D0D0D]">4.9 / 5.0</span>
              </div>
              <p className="mt-1 text-xs text-[#515053]">4.9 out of 5 stars based on 100+ multi-store retail chains</p>
              <blockquote className="mt-4 border-l-2 border-[#EA5F20] pl-3 text-xs italic text-[#0D0D0D]">
                &ldquo;Moving from disconnected POS and spreadsheets to eRetailMS cut our stockout gap by 34% in 60 days.&rdquo;
                <cite className="mt-1 block not-italic font-semibold text-[#515053]">— Ops Director, Acme Apparel (42 Stores)</cite>
              </blockquote>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-8">
              {[
                { metric: '+34%', label: 'Faster POS Checkout', sub: 'Offline-first + multi-tender' },
                { metric: '94.3%', label: 'Forecast Accuracy', sub: 'Prophet + XGBoost + LightGBM' },
                { metric: '0 Leakage', label: '3-Way Match Guard', sub: 'PO-GRN-Invoice Isolation Forest' },
              ].map((m) => (
                <div key={m.label} className="rounded-xl border border-black/8 bg-[#F8F5F3] p-5">
                  <p className="font-mono-num text-2xl font-bold text-[#EA5F20]">{m.metric}</p>
                  <p className="mt-1 text-sm font-semibold text-[#0D0D0D]">{m.label}</p>
                  <p className="mt-0.5 text-xs text-[#515053]">{m.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Transparent INR Pricing (FEAT-009 + Ref 02 Cat. 24 Yearly Toggle) */}
        <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[#EA5F20]">PRICING</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0D0D0D] sm:text-3xl">
                Open, transparent INR plans
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-white px-4 py-2 text-xs">
              <span className={!annualBilling ? 'font-semibold text-[#0D0D0D]' : 'text-[#515053]'}>Monthly</span>
              <button
                type="button"
                role="switch"
                aria-checked={annualBilling}
                aria-label="Toggle annual billing (save 15%)"
                onClick={() => setAnnualBilling((v) => !v)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  annualBilling ? 'bg-[#EA5F20]' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    annualBilling ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className={annualBilling ? 'font-semibold text-[#0D0D0D]' : 'text-[#515053]'}>
                Annual <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono-num text-[10px] font-bold text-emerald-700">Save 15%</span>
              </span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0D0D0D]">
                <Store className="h-4 w-4 text-[#EA5F20]" />
                <span>Vendor Plans</span>
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {VENDOR_PLANS.map((plan) => {
                  const rawNum = Number(plan.priceInr.replace(/[^0-9]/g, ''));
                  const displayPrice =
                    rawNum === 0
                      ? '₹0'
                      : annualBilling
                        ? `₹${Math.round(rawNum * 0.85).toLocaleString('en-IN')}`
                        : plan.priceInr;
                  return (
                    <div
                      key={plan.id}
                      className={`relative rounded-xl border p-4 ${
                        plan.popular ? 'border-[#EA5F20] bg-white shadow-md' : 'border-black/10 bg-white'
                      }`}
                    >
                      {plan.popular && (
                        <span className="mb-2 inline-block rounded-full bg-[#EA5F20] px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase text-white">
                          Most Popular
                        </span>
                      )}
                      <span className="block font-mono-num text-xs font-bold uppercase text-[#515053]">{plan.name}</span>
                      <p className="mt-1 font-mono-num text-xl font-bold text-[#0D0D0D]">
                        {displayPrice}
                        <span className="text-xs font-normal text-[#515053]">{annualBilling && rawNum > 0 ? '/mo (annual)' : plan.cadence}</span>
                      </p>
                      <ul className="mt-3 space-y-1.5 text-[11px] text-[#515053]">
                        {plan.highlights.slice(0, 3).map((h) => (
                          <li key={h} className="flex items-start gap-1.5">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#0D0D0D]">
                <Building2 className="h-4 w-4 text-[#EA5F20]" />
                <span>Retailer Plans</span>
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {RETAILER_PLANS.map((plan) => {
                  const rawNum = Number(plan.priceInr.replace(/[^0-9]/g, ''));
                  const displayPrice = annualBilling
                    ? `₹${Math.round(rawNum * 0.85).toLocaleString('en-IN')}`
                    : plan.priceInr;
                  return (
                    <div
                      key={plan.id}
                      className={`relative rounded-xl border p-4 ${
                        plan.popular ? 'border-[#EA5F20] bg-white shadow-md' : 'border-black/10 bg-white'
                      }`}
                    >
                      {plan.popular && (
                        <span className="mb-2 inline-block rounded-full bg-[#EA5F20] px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase text-white">
                          Most Popular
                        </span>
                      )}
                      <span className="block font-mono-num text-xs font-bold uppercase text-[#515053]">{plan.name}</span>
                      <p className="mt-1 font-mono-num text-xl font-bold text-[#0D0D0D]">
                        {displayPrice}
                        <span className="text-xs font-normal text-[#515053]">{annualBilling ? '/mo (annual)' : plan.cadence}</span>
                      </p>
                      <ul className="mt-3 space-y-1.5 text-[11px] text-[#515053]">
                        {plan.highlights.slice(0, 3).map((h) => (
                          <li key={h} className="flex items-start gap-1.5">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PLAN_ADDONS.map((a) => (
              <div key={a.name} className="flex items-center justify-between rounded-xl border border-black/10 bg-white px-4 py-3 text-xs">
                <span className="font-medium text-[#0D0D0D]">{a.name}</span>
                <span className="font-mono-num font-bold text-[#EA5F20]">{a.price}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Pre-Footer Orange CTA Band */}
        <section id="partners" className="bg-orange-band py-16 text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Try the eRetailMS Retail OS Today
              </h2>
              <p className="mt-2 text-sm text-white/90">
                Launch your multi-store workspace or register as a verified B2B supplier — 14-day Stage A interactive pilot ready.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
              <button
                type="button"
                onClick={() => setOnboardingType('Retailer')}
                className="min-h-[48px] rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#EA5F20] hover:bg-zinc-100"
              >
                Start retailer onboarding
              </button>
              <button
                type="button"
                onClick={() => setOnboardingType('Partner')}
                className="min-h-[48px] rounded-lg border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Register as Partner
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Dark #0D0D0D Footer with 3x3 Social & Quick-Access Grid right of Access */}
      <footer className="bg-[#0D0D0D] text-zinc-400">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-8">
            <a href="#top" className="flex items-center gap-2.5 text-white">
              <span className="grid h-7 w-7 grid-cols-3 gap-0.5 rounded-lg bg-[#EA5F20] p-1.5">
                <span className="rounded-full bg-white" />
                <span className="rounded-full bg-white/70" />
                <span className="rounded-full bg-white" />
                <span className="rounded-full bg-white/70" />
                <span className="rounded-full bg-white" />
                <span className="rounded-full bg-white/70" />
                <span className="rounded-full bg-white" />
                <span className="rounded-full bg-white/70" />
                <span className="rounded-full bg-white" />
              </span>
              <span className="text-base font-bold tracking-tight">eRetailMS</span>
            </a>
            <span className="font-mono-num text-[11px] text-zinc-500">AI-Native Retail Operating System</span>
          </div>

          <div className="grid grid-cols-2 gap-8 border-b border-white/10 py-10 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <p className="text-sm font-semibold text-white">eRetailMS</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><a href="#about" className="hover:text-white">What is RMS?</a></li>
                <li><a href="#departments" className="hover:text-white">Capabilities</a></li>
                <li><a href="#pricing" className="hover:text-white">INR Pricing</a></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Portals</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><button type="button" onClick={() => onEnterWorkspace('head-office')} className="hover:text-white">Head Office BI</button></li>
                <li><button type="button" onClick={() => onEnterWorkspace('pos')} className="hover:text-white">Cashier / POS</button></li>
                <li><button type="button" onClick={() => onEnterWorkspace('staff-management')} className="hover:text-white">Staff &amp; HRMS</button></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Integrations</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><span>Shopify &amp; Myntra</span></li>
                <li><span>GSTN E-Invoice</span></li>
                <li><span>WhatsApp Business</span></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Solutions</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><span>Apparel &amp; Fashion</span></li>
                <li><span>FMCG &amp; FEFO</span></li>
                <li><span>Cosmetics &amp; Electronics</span></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Access</p>
              <ul className="mt-3 space-y-2 text-xs">
                <li><button type="button" onClick={() => setSignInOpen(true)} className="hover:text-white">Module Sign In</button></li>
                <li><button type="button" onClick={() => setGuideOpen(true)} className="hover:text-white">RMS Guide</button></li>
                <li><span className="inline-flex items-center gap-1"><TrendingUp className="h-3 w-3 text-[#EA5F20]" /> 11 ML Models</span></li>
              </ul>
            </div>

            {/* 3x3 Social & Quick-Access Grid on right side of Access */}
            <div>
              <p className="text-sm font-semibold text-white">Connect</p>
              <div className="mt-3 grid w-fit grid-cols-3 gap-2" aria-label="Social media and quick access links">
                {[
                  {
                    name: 'LinkedIn',
                    href: 'https://linkedin.com',
                    svg: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                      </svg>
                    ),
                  },
                  {
                    name: 'WhatsApp',
                    href: 'https://wa.me/',
                    svg: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2m5.81 14.08c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.61.85 2.08.92 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.32-.13.62.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.46 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.07.13.07.73-.17 1.41Z" />
                      </svg>
                    ),
                  },
                  {
                    name: 'Instagram',
                    href: 'https://instagram.com',
                    svg: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
                      </svg>
                    ),
                  },
                  {
                    name: 'Facebook',
                    href: 'https://facebook.com',
                    svg: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
                      </svg>
                    ),
                  },
                  {
                    name: 'X',
                    href: 'https://x.com',
                    svg: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    ),
                  },
                  {
                    name: 'YouTube',
                    href: 'https://youtube.com',
                    svg: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                      </svg>
                    ),
                  },
                ].map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={soc.name}
                    title={soc.name}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#EA5F20] hover:bg-[#EA5F20]"
                  >
                    {soc.svg}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setSignInOpen(true)}
                  aria-label="Module Sign In"
                  title="Module Sign In"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#EA5F20] hover:bg-[#EA5F20]"
                >
                  <ShieldCheck className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  aria-label="RMS Guide"
                  title="RMS Guide"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#EA5F20] hover:bg-[#EA5F20]"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onEnterWorkspace('super-admin')}
                  aria-label="Open Demo Workspace"
                  title="Open Demo Workspace"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#EA5F20] hover:bg-[#EA5F20]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          <div className="pt-6 text-center text-xs text-zinc-500">
            © 2026 eRetailMS-SaaS. All Rights Reserved. Tenant &amp; Store Scoped Retail OS.
          </div>
        </div>
      </footer>

      {/* Floating RMS Guide Button */}
      <button
        type="button"
        onClick={() => setGuideOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-white shadow-lg hover:bg-[#EA5F20]"
      >
        <HelpCircle className="h-4 w-4" />
        <span>Open RMS Guide</span>
      </button>

      {/* Interactive 4-Route RMS Guide Drawer */}
      {guideOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/30">
          <div className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <div>
                <h3 className="text-base font-semibold text-zinc-950">RMS Guide</h3>
                <p className="text-xs text-zinc-500">A quick guide to getting started</p>
              </div>
              <button type="button" onClick={() => setGuideOpen(false)} aria-label="Close RMS Guide" className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-xs text-zinc-600">
              Hi! I am the RMS Guide. Choose what describes you and I will point you to the correct secure path.
            </p>
            <div className="mt-3 space-y-2">
              {(Object.keys(GUIDE_CONTENT) as GuideRoute[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGuideRoute(key)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded border px-3 py-2 text-left text-xs font-medium ${
                    guideRoute === key ? 'border-[#EA5F20] bg-[#EA5F20] text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-800 hover:bg-zinc-100'
                  }`}
                >
                  <span>{GUIDE_CONTENT[key].label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <div className="mt-4 flex-1 rounded border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-700">
              <p>{GUIDE_CONTENT[guideRoute].text}</p>
              <button
                type="button"
                onClick={() => {
                  setGuideOpen(false);
                  if (guideRoute === 'vendor') setOnboardingType('Partner');
                  else if (guideRoute === 'retailer' || guideRoute === 'single-store') {
                    setSelectedRetailerPlan(guideRoute === 'single-store' ? 'Basic' : 'Professional');
                    setOnboardingType('Retailer');
                  } else {
                    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded bg-[#EA5F20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E92C02]"
              >
                {GUIDE_CONTENT[guideRoute].cta}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Module 01-12 Overview Modal */}
      {selectedCap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4">
          <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#EA5F20]">
                  MODULE {selectedCap.code} OVERVIEW
                </span>
                <h3 className="mt-1 text-lg font-bold text-zinc-950">{selectedCap.title}</h3>
              </div>
              <button type="button" onClick={() => setSelectedCap(null)} aria-label="Close module overview" className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-xs">
              <div className="rounded border border-zinc-200 bg-zinc-50 p-3">
                <p className="font-semibold uppercase tracking-wider text-zinc-500">A Glimpse Inside</p>
                <p className="mt-1 font-mono-num text-zinc-900">{selectedCap.glimpse}</p>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-zinc-500">Screens</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedCap.screens.map((s) => (
                    <span key={s} className="rounded border border-zinc-200 bg-white px-2.5 py-1 font-medium text-zinc-800">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold uppercase tracking-wider text-zinc-500">How It Connects</p>
                <p className="mt-1 leading-relaxed text-zinc-600">{selectedCap.howItConnects}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setSelectedCap(null)} className="min-h-[44px] rounded border border-zinc-300 px-4 py-2 text-xs font-medium text-zinc-800">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedCap.portalId;
                  setSelectedCap(null);
                  onEnterWorkspace(target);
                }}
                className="min-h-[44px] rounded bg-[#EA5F20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E92C02]"
              >
                Open in Demo Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Retailer / Vendor Onboarding Modal */}
      {onboardingType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/40 p-4">
          <form onSubmit={handleOnboardingSubmit} className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-zinc-950">
                {onboardingType === 'Retailer' ? 'Retailer Onboarding' : 'Vendor Registration Form'}
              </h3>
              <button type="button" onClick={() => setOnboardingType(null)} aria-label="Close modal" className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {onboardingType === 'Retailer'
                ? 'Your request is reviewed by a Super Admin. A tenant is created only after approval.'
                : 'Your account starts on the Free plan after approval. PAN and GST details are added after login.'}
            </p>
            <div className="mt-4 space-y-3">
              {onboardingType === 'Retailer' && (
                <div className="grid grid-cols-3 gap-2">
                  {(['Basic', 'Professional', 'Enterprise'] as const).map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setSelectedRetailerPlan(plan)}
                      className={`min-h-[44px] rounded border px-2 py-1.5 text-xs font-semibold ${
                        selectedRetailerPlan === plan ? 'border-[#EA5F20] bg-[#EA5F20] text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-800'
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              )}
              <input
                required
                name="businessName"
                placeholder={onboardingType === 'Retailer' ? 'Business name *' : 'Vendor Name *'}
                className="h-11 w-full rounded border border-zinc-300 px-3 text-sm"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input required name="workEmail" type="email" placeholder="Work Email *" className="h-11 w-full rounded border border-zinc-300 px-3 text-sm" />
                <input required name="cityState" placeholder="City / State *" className="h-11 w-full rounded border border-zinc-300 px-3 text-sm" />
              </div>
              {onboardingType === 'Retailer' && (
                <div className="flex flex-wrap gap-1.5">
                  {['Inventory & stock', 'POS & billing', 'Purchasing & vendors', 'Finance', 'Department workspaces', 'Reports & analytics'].map((mod) => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => toggleModule(mod)}
                      className={`rounded border px-2.5 py-1 text-[11px] font-medium ${
                        selectedModules.includes(mod) ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      {mod}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" className="mt-5 min-h-[44px] w-full rounded-lg bg-[#EA5F20] px-4 py-2 text-sm font-semibold text-white hover:bg-[#E92C02]">
              {onboardingType === 'Retailer' ? 'Submit onboarding request' : 'Submit Registration'}
            </button>
          </form>
        </div>
      )}

      {/* Split-Screen Per-Role Sign-In Modal (Username, Password & Google OAuth) */}
      {signInOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Role Sign In"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/50 p-4 backdrop-blur-xs"
        >
          <div className="animate-panel grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl md:grid-cols-12">
            <div className="flex flex-col justify-between bg-[#0D0D0D] p-6 text-white md:col-span-5">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>JWT + RBAC Guard</span>
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight">Dedicated Role Sign-In</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Separate login credentials &amp; Google SSO scoped to each of the 17 retail roles.
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {PORTALS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectLoginRole(p.id)}
                      className={`rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                        loginPortalId === p.id
                          ? 'bg-[#EA5F20] text-white'
                          : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6 space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/80 p-3.5 text-xs">
                <div className="flex items-center gap-3">
                  <RoleAvatar portalId={loginPortalId} size="lg" />
                  <div>
                    <p className="font-mono-num text-[10px] uppercase tracking-wider text-zinc-400">Active Role Avatar</p>
                    <p className="font-semibold text-white">{ROLE_AVATAR_MAP[loginPortalId].personaName}</p>
                    <p className="text-[11px] text-zinc-400">{ROLE_AVATAR_MAP[loginPortalId].roleTitle}</p>
                  </div>
                </div>
                <p className="font-mono-num text-[11px] text-emerald-400">/login/{loginPortalId}</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!loginUsername.trim() || !loginPassword.trim()) return;
                setSignInOpen(false);
                onEnterWorkspace(loginPortalId);
              }}
              className="p-6 md:col-span-7"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-zinc-950">
                    {PORTALS.find((p) => p.id === loginPortalId)?.label} Login
                  </h3>
                  <p className="font-mono-num text-[11px] text-zinc-500">Route: /login/{loginPortalId}</p>
                </div>
                <button type="button" onClick={() => setSignInOpen(false)} aria-label="Close sign in" className="flex h-11 w-11 items-center justify-center rounded border border-zinc-200">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="login-module-select" className="mb-1 block text-xs font-medium text-zinc-700">
                    Select Role Workspace (17 Roles) *
                  </label>
                  <select
                    id="login-module-select"
                    value={loginPortalId}
                    onChange={(e) => selectLoginRole(e.target.value as PortalId)}
                    className="h-11 w-full rounded border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-900"
                  >
                    {PORTALS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label} ({p.group} · {p.badge})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="login-username" className="mb-1 block text-xs font-medium text-zinc-700">
                    Username or Work Email *
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder={`${loginPortalId}@eretailms.demo`}
                    className="h-11 w-full rounded border border-zinc-300 bg-white px-3 font-mono-num text-xs text-zinc-900 focus:border-[#EA5F20] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label htmlFor="login-password" className="text-xs font-medium text-zinc-700">
                      Password *
                    </label>
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((v) => !v)}
                      className="text-[11px] font-medium text-zinc-600 hover:text-zinc-950"
                    >
                      {showPassword ? 'Hide password' : 'Show password'}
                    </button>
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="h-11 w-full rounded border border-zinc-300 bg-white px-3 font-mono-num text-xs text-zinc-900 focus:border-[#EA5F20] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-lg bg-[#EA5F20] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#E92C02]"
                >
                  Sign in as {PORTALS.find((p) => p.id === loginPortalId)?.label}
                </button>

                <div className="relative py-1 text-center">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-zinc-200" />
                  </div>
                  <span className="relative bg-white px-2 text-[11px] font-medium text-zinc-500">or continue with</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSignInOpen(false);
                    onEnterWorkspace(loginPortalId);
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>Continue with Google ({PORTALS.find((p) => p.id === loginPortalId)?.label})</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
