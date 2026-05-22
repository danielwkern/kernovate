import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, HardHat, ShieldCheck, Clock, TrendingUp, Recycle, BedDouble } from "lucide-react";

const metrics = [
  {
    value: "1,420",
    unit: "HRS",
    label: "Total Workforce Hours Generated",
    tag: "METRIC // CORE_INITIALIZATION",
  },
  {
    value: "12",
    unit: "CERT",
    label: "Safety & OSHA Certifications Earned",
    tag: "METRIC // CORE_INITIALIZATION",
  },
  {
    value: "100%",
    unit: "RATE",
    label: "Trainee Program Completion Rate",
    tag: "METRIC // CORE_INITIALIZATION",
  },
];

const populations = [
  {
    label: "Transitional Housing",
    body: "Individuals moving out of emergency shelters, transitional housing programs, or chronic homelessness into stable living situations.",
  },
  {
    label: "Addiction Recovery",
    body: "People in active recovery programs who need stable employment as part of their long-term recovery and reintegration plan.",
  },
  {
    label: "Post-Incarceration",
    body: "Individuals reintegrating from incarceration who face significant barriers to conventional employment and need a verified pathway.",
  },
];

const continuum = [
  { label: "CRISIS", icon: ShieldCheck, sub: "Identified by COC agencies, shelters, or partner referrals" },
  { label: "BEDS", icon: BedDouble, sub: "Stable housing secured through emergency logistics delivery" },
  { label: "WORKS", icon: HardHat, sub: "Employment and green job training within SPRINGS operations" },
  { label: "SELF-SUFFICIENCY", icon: TrendingUp, sub: "Permanent local employment and community reintegration" },
];

export default function Works() {
  return (
    <div className="min-h-screen bg-[#071826] pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative bg-[#071826] border-b border-[#2F6B45]/30 py-14 md:py-24 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* launch badge */}
            <div className="inline-flex items-center gap-2 border border-[#C6A64F]/60 px-3 py-1.5 rounded-sm mb-6">
              <span className="w-1.5 h-1.5 bg-[#C6A64F] animate-pulse" />
              <span className="text-[10px] font-black tracking-[0.22em] text-[#C6A64F] uppercase">Launching Q2 2026</span>
            </div>

            {/* program label */}
            <div className="flex items-center gap-2 mb-4">
              <HardHat className="w-5 h-5 text-[#2F6B45]" />
              <span className="text-sm font-black tracking-[0.22em] text-white uppercase">WORKS</span>
              <span className="text-[#2F6B45] font-black text-lg">//</span>
              <span className="text-[11px] font-black tracking-[0.18em] text-[#2F6B45] uppercase">WORKFORCE PATHWAYS</span>
            </div>

            <h1 className="font-display font-black text-3xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight mb-6 max-w-3xl">
              Green Jobs.<br />
              <span className="text-[#C6A64F]">Real Pathways.</span>
            </h1>
            <p className="text-base text-white/60 max-w-2xl leading-relaxed font-mono">
              Stable employment and green job training for individuals facing significant barriers — transitioning from homelessness, addiction recovery, and incarceration into self-sufficiency within a single organizational continuum.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">

        {/* ── OPERATIONAL MODEL + METRICS ───────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Operational Model</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-start">
            {/* narrative */}
            <div className="space-y-5 text-white/60 text-sm leading-relaxed font-mono">
              <p>
                WORKS trainees are not doing peripheral volunteer tasks. They are operating inside the SPRINGS deconstruction facility — managing raw material intake logistics, running deconstruction machinery, sorting recovered steel, foam, and fiber streams, and executing scheduling within the pickup and delivery network.
              </p>
              <p>
                Every unit processed by a WORKS trainee directly funds the BEDS Emergency Logistics program. The model is self-reinforcing: environmental revenue creates employment that creates housing stability.
              </p>
              <p>
                Trainees complete a structured certification pathway including OSHA 10-hour safety, forklift operation, material handling, and logistics coordination before transitioning to permanent local employment.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Link href="/contact">
                  <button
                    data-testid="button-works-refer"
                    className="border border-[#2F6B45] bg-[#2F6B45]/10 hover:bg-[#2F6B45] text-white font-black py-3 px-5 rounded-sm transition-all text-xs tracking-widest uppercase flex items-center gap-2"
                  >
                    Refer Someone
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </Link>
                <Link href="/contact">
                  <button
                    data-testid="button-works-partner"
                    className="border border-white/20 hover:border-[#2F6B45] text-white/60 hover:text-white font-black py-3 px-5 rounded-sm transition-all text-xs tracking-widest uppercase flex items-center gap-2"
                  >
                    Partner With Us
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </Link>
              </div>
            </div>

            {/* metrics dashboard */}
            <div className="border border-[#2F6B45]/40 rounded-sm overflow-hidden">
              <div className="bg-[#2F6B45]/10 border-b border-[#2F6B45]/40 px-5 py-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#2F6B45] animate-pulse" />
                <span className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase">Systems Dashboard // Live Operation</span>
              </div>
              {metrics.map((m, i) => (
                <div
                  key={m.label}
                  className={`p-5 flex items-start justify-between gap-4 ${i < metrics.length - 1 ? "border-b border-[#2F6B45]/30" : ""}`}
                  data-testid={`metric-works-${m.unit.toLowerCase()}`}
                >
                  <div className="flex-1">
                    <p className="text-[9px] font-black tracking-[0.18em] text-[#2F6B45] uppercase mb-2">{m.tag}</p>
                    <p className="text-xs text-white/50 font-mono leading-snug">{m.label}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-2xl font-black text-white tracking-tight">{m.value}</div>
                    <div className="text-[9px] font-black tracking-widest text-[#2F6B45]">{m.unit}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── THE CONTINUUM ──────────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">The Kernovate Continuum</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>

          <p className="text-white/50 text-sm font-mono max-w-2xl mb-10 leading-relaxed">
            Through three integrated programs, Kernovate addresses solid waste diversion, housing instability, and workforce barriers simultaneously — creating a direct pathway from crisis to self-sufficiency within a single organizational structure.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-[#2F6B45]/20">
            {continuum.map((step, i) => (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#071826] border border-[#2F6B45]/30 p-5 flex flex-col gap-3"
                data-testid={`continuum-step-${i}`}
              >
                <step.icon className="w-4 h-4 text-[#2F6B45]" />
                <div>
                  <p className="text-[10px] font-black tracking-[0.2em] text-white uppercase mb-1">{step.label}</p>
                  {i < continuum.length - 1 && (
                    <span className="text-[#2F6B45] font-black text-xs">→</span>
                  )}
                </div>
                <p className="text-[10px] text-white/40 font-mono leading-relaxed">{step.sub}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── WHO WORKS SERVES ───────────────────────────────────────────── */}
        <section>
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Eligibility // Who We Serve</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>

          <div className="grid md:grid-cols-3 gap-px bg-[#2F6B45]/20">
            {populations.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#071826] border border-[#2F6B45]/30 hover:border-[#2F6B45] p-6 transition-all"
                data-testid={`card-population-${i}`}
              >
                <p className="text-[10px] font-black tracking-[0.2em] text-[#2F6B45] uppercase mb-3">{p.label}</p>
                <div className="h-px bg-[#2F6B45]/30 mb-4" />
                <p className="text-xs text-white/50 font-mono leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── PARTNER CTA ────────────────────────────────────────────────── */}
        <section className="border border-[#2F6B45]/40 rounded-sm overflow-hidden">
          <div className="bg-[#2F6B45]/10 border-b border-[#2F6B45]/40 px-6 py-3">
            <span className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase">Action Required // Engage</span>
          </div>
          <div className="p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-bold text-xl text-white mb-2">Ready to Build This Together?</h3>
              <p className="text-white/50 text-sm font-mono max-w-lg">
                Whether you're a referring agency, an employer looking to hire program graduates, or a community partner — reach out through our contact form to get started.
              </p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <Link href="/contact">
                <button
                  data-testid="button-works-cta-refer"
                  className="border border-[#2F6B45] bg-[#2F6B45] hover:bg-[#2F6B45]/80 text-white font-black py-3 px-5 rounded-sm transition-all text-xs tracking-widest uppercase flex items-center gap-2"
                >
                  Refer Someone
                  <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
              <Link href="/contact">
                <button
                  data-testid="button-works-cta-partner"
                  className="border border-white/20 hover:border-[#2F6B45] text-white/60 hover:text-white font-black py-3 px-5 rounded-sm transition-all text-xs tracking-widest uppercase"
                >
                  Partner With Us
                </button>
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
