import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Recycle, BedDouble, HardHat } from "lucide-react";
import { ImpactTicker } from "@/components/ImpactTicker";

const programs = [
  {
    label: "SPRINGS",
    sub: "LANDFILL DIVERSION",
    icon: Recycle,
    href: "/recycling",
    cta: "View Program",
    body: "Deconstruction and material recovery that diverts mattresses and box springs from McLean County landfills. The operational revenue engine that funds BEDS and WORKS.",
  },
  {
    label: "BEDS",
    sub: "EMERGENCY LOGISTICS",
    icon: BedDouble,
    href: "/beds",
    cta: "View Program",
    body: "Recovered mattresses are inspected, sanitized, and delivered to households in crisis through a referral network of Continuum of Care agencies and shelters.",
  },
  {
    label: "WORKS",
    sub: "WORKFORCE PATHWAYS",
    icon: HardHat,
    href: "/works",
    cta: "View Program",
    body: "Stable employment and green job training for individuals transitioning out of homelessness, addiction recovery, and incarceration. A direct path from crisis to self-sufficiency.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex items-center bg-[#071826] overflow-hidden">
        {/* grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* accent glow */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#2F6B45]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-16 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="max-w-3xl"
          >
            {/* status badge */}
            <div className="inline-flex items-center gap-2 border border-[#2F6B45] px-3 py-1.5 rounded-sm mb-8">
              <span className="w-1.5 h-1.5 bg-[#2F6B45] animate-pulse" />
              <span className="text-[10px] font-black tracking-[0.2em] text-[#2F6B45] uppercase">
                Bloomington, Illinois — Est. 2024
              </span>
            </div>

            {/* headline */}
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.0] text-white uppercase tracking-tight mb-6">
              Divert Waste.<br />
              <span className="text-[#C6A64F]">Rebuild Lives.</span>
            </h1>

            <p className="text-base md:text-lg text-white/60 mb-10 leading-relaxed max-w-2xl font-mono">
              McLean County's circular mattress recovery infrastructure. An integrated model for environmental recovery and systems-based workforce reintegration.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/recycling">
                <button
                  data-testid="button-hero-springs"
                  className="group border border-[#2F6B45] bg-[#2F6B45]/10 hover:bg-[#2F6B45] text-white font-black py-3.5 px-6 rounded-sm transition-all flex items-center gap-3 text-sm tracking-widest uppercase"
                >
                  <Recycle className="w-4 h-4" />
                  SPRINGS — Schedule Pickup
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <Link href="/beds">
                <button
                  data-testid="button-hero-beds"
                  className="group border border-white/20 hover:border-[#2F6B45] text-white/70 hover:text-white font-black py-3.5 px-6 rounded-sm transition-all flex items-center gap-3 text-sm tracking-widest uppercase"
                >
                  <BedDouble className="w-4 h-4" />
                  BEDS — Emergency Delivery
                </button>
              </Link>
              <Link href="/works">
                <button
                  data-testid="button-hero-works"
                  className="group border border-white/20 hover:border-[#C6A64F] text-white/70 hover:text-white font-black py-3.5 px-6 rounded-sm transition-all flex items-center gap-3 text-sm tracking-widest uppercase"
                >
                  <HardHat className="w-4 h-4" />
                  WORKS — Pathways
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── IMPACT TICKER ─────────────────────────────────────────────────── */}
      <ImpactTicker />

      {/* ── THREE PROGRAMS ────────────────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-[#071826] relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* section label */}
          <div className="flex items-center gap-4 mb-12">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Integrated Program Infrastructure</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#2F6B45]/20">
            {programs.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#071826] border border-[#2F6B45]/30 hover:border-[#2F6B45] p-8 flex flex-col gap-6 transition-all group"
                data-testid={`card-program-${p.label.toLowerCase()}`}
              >
                {/* program label */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p.icon className="w-4 h-4 text-[#2F6B45]" />
                    <span className="text-[11px] font-black tracking-[0.22em] text-white uppercase">{p.label}</span>
                    <span className="text-[#2F6B45] font-black">//</span>
                    <span className="text-[9px] font-black tracking-[0.18em] text-[#2F6B45] uppercase">{p.sub}</span>
                  </div>
                  <div className="h-px bg-[#2F6B45]/30 mt-3" />
                </div>

                <p className="text-white/60 text-sm leading-relaxed flex-1 font-mono">
                  {p.body}
                </p>

                <Link href={p.href}>
                  <span className="inline-flex items-center gap-2 text-[10px] font-black tracking-[0.2em] uppercase text-[#2F6B45] group-hover:text-white transition-colors">
                    {p.cta}
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOUNDER VIDEO ─────────────────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[10px] font-black tracking-[0.25em] text-primary/50 uppercase">Founder's Statement</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative overflow-hidden shadow-2xl bg-black aspect-video rounded-sm">
              <iframe
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/4Qmpm7GvKCY?si=NoAutoplay"
                title="Message from Founder Kerry Kern"
                frameBorder="0"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>

            <div className="mt-12 border border-[#2F6B45]/40 bg-[#071826] p-8 rounded-sm text-center">
              <p className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase mb-3">BEDS // Emergency Logistics</p>
              <h3 className="font-display font-bold text-xl text-white mb-3">Partner with BEDS</h3>
              <p className="text-white/60 mb-6 max-w-md mx-auto text-sm font-mono">
                Housing agencies and case workers can submit referrals directly through our partner portal.
              </p>
              <a
                href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#2F6B45] bg-[#2F6B45]/10 hover:bg-[#2F6B45] text-white font-black py-3 px-6 rounded-sm transition-all text-xs tracking-widest uppercase"
              >
                Submit a Referral
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
