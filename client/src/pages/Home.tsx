import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Recycle, BedDouble, HardHat, Activity } from "lucide-react";
import { ImpactTicker } from "@/components/ImpactTicker";

// Mechanical easing token — snap-in, ease-settle
const MECHANICAL = [0.25, 1, 0.5, 1] as const;

export default function Home() {
  return (
    <div className="flex flex-col">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex items-center bg-[#071826] overflow-hidden">

        {/* Engineering grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        {/* Directional light falloff — right edge, no glow blobs */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#071826] via-[#071826]/80 to-transparent pointer-events-none z-10" />

        {/* Documentary warehouse photography — operational physicality */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=1400&q=75"
            alt="Warehouse operations"
            className="absolute right-0 top-0 h-full w-1/2 object-cover object-center opacity-30"
          />
          {/* Grid overlay on photo — keeps it structural */}
          <div
            className="absolute right-0 top-0 h-full w-1/2 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
        </div>

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 py-16 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: MECHANICAL }}
            className="max-w-2xl"
          >
            {/* System status pill — JetBrains Mono, Recovery Gold */}
            <div className="inline-flex items-center gap-2 border border-[#D9A441]/50 px-3 py-1.5 mb-8">
              <span className="w-1.5 h-1.5 bg-[#D9A441] animate-pulse" />
              <span className="text-[10px] font-black tracking-[0.2em] text-[#D9A441] uppercase font-mono">
                Bloomington, Illinois — Est. 2024
              </span>
            </div>

            {/* Master headline — Space Grotesk, forced uppercase */}
            <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.0] text-white uppercase tracking-tight mb-6">
              Divert Waste.<br />
              <span className="text-[#D9A441]">Rebuild Lives.</span>
            </h1>

            {/* Sub-headline — Inter body copy, not mono */}
            <p className="text-base md:text-lg text-white/60 mb-10 leading-relaxed max-w-xl">
              McLean County's circular mattress recovery infrastructure. An integrated system for environmental recovery and structured workforce reintegration.
            </p>

            {/* ── CTA Pipeline Array ── three audience entry points */}
            <div className="flex flex-col sm:flex-row gap-3 flex-wrap">

              {/* CTA 1: Commercial & Residential — Recovery Gold fill */}
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-hero-springs"
                  className="
                    flex items-center gap-3 text-xs font-black tracking-[0.14em] uppercase
                    bg-[#D9A441] hover:bg-[#D9A441]/85 active:bg-[#D9A441]/75
                    text-[#071826] py-3.5 px-6
                    border border-[#D9A441]
                    transition-colors duration-[220ms]
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  <Recycle className="w-4 h-4 flex-shrink-0" />
                  SCHEDULE PICKUP // SPRINGS ENTRY
                  <ArrowRight className="w-3 h-3 flex-shrink-0" />
                </button>
              </Link>

              {/* CTA 2: Municipalities & Funders — Steel Blue outline */}
              <Link href="/recycling">
                <button
                  data-testid="button-hero-data"
                  className="
                    flex items-center gap-3 text-xs font-black tracking-[0.14em] uppercase
                    border border-[#3A78C2] text-[#3A78C2]
                    hover:bg-[#3A78C2]/10 hover:border-[#3A78C2]
                    py-3.5 px-6
                    transition-colors duration-[220ms]
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  <Activity className="w-4 h-4 flex-shrink-0" />
                  REVIEW INFRASTRUCTURE DATA
                </button>
              </Link>

              {/* CTA 3: Social Workers & COC Agencies — text + arrow */}
              <Link href="/referral-portal">
                <button
                  data-testid="button-hero-beds"
                  className="
                    flex items-center gap-3 text-xs font-black tracking-[0.14em] uppercase
                    border border-white/15 hover:border-[#2F6B45]
                    text-white/55 hover:text-white
                    py-3.5 px-6
                    transition-colors duration-[220ms]
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  <BedDouble className="w-4 h-4 flex-shrink-0" />
                  REFER CLIENT // BEDS PORTAL
                  <ArrowRight className="w-3 h-3 flex-shrink-0" />
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── IMPACT TICKER ─────────────────────────────────────────────────── */}
      <ImpactTicker />

      {/* ── CORE CONTINUUM BENTO GRID ─────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-[#071826] relative overflow-hidden">
        {/* Background grid texture */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#2F6B45 1px, transparent 1px), linear-gradient(90deg, #2F6B45 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Section label */}
          <div className="flex items-center gap-4 mb-3">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[9px] font-black tracking-[0.28em] text-[#2F6B45] uppercase font-mono">DATA SYSTEM // CORE_CONTINUUM_INDEX</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>
          <p className="text-center text-[9px] font-mono text-[#2F6B45]/50 tracking-widest mb-10 uppercase">Integrated Program Infrastructure</p>

          {/* ── Bento Grid: SPRINGS (left, full-height) + BEDS/WORKS (right, stacked) ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#2F6B45]/20">

            {/* SPRINGS — left column, spans 2 rows */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0, duration: 0.38, ease: MECHANICAL }}
              className="
                md:row-span-2
                bg-[#071826] border border-[#2F6B45]/30 hover:border-[#2F6B45]
                p-8 flex flex-col gap-6
                transition-colors duration-[220ms] group
              "
              style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
              data-testid="card-program-springs"
            >
              {/* Program label */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Recycle className="w-4 h-4 text-[#2F6B45]" />
                  <span className="text-[11px] font-black tracking-[0.22em] text-white uppercase font-display">SPRINGS</span>
                  <span className="text-[#D9A441] font-black">//</span>
                  <span className="text-[9px] font-black tracking-[0.18em] text-[#2F6B45] uppercase font-mono">LANDFILL DIVERSION</span>
                </div>
                <div className="h-px bg-[#2F6B45]/30 mt-3" />
              </div>

              {/* Body copy */}
              <p className="text-white/60 text-sm leading-relaxed">
                The mechanical engine. SPRINGS deconstructs post-consumer bedding waste, recovering raw bulk steel, polyurethane foam, structural timber, and textile fiber — keeping materials out of McLean County landfills while generating the operational revenue that funds BEDS and WORKS.
              </p>

              {/* Material manifest — dashed grid divider */}
              <div className="border border-dashed border-[#2F6B45]/20 p-4 flex flex-col gap-2">
                <p className="text-[9px] font-mono font-black tracking-[0.2em] text-[#2F6B45] uppercase mb-1">Input Manifest: 1× Mattress Unit</p>
                {[
                  { label: "HIGH-CARBON STEEL", pct: "56%", dest: "Smelted / Reclaimed" },
                  { label: "POLYURETHANE FOAM", pct: "18%", dest: "Re-bonded Underlay" },
                  { label: "STRUCTURAL TIMBER", pct: "15%", dest: "Mulch / Bio-fuel" },
                  { label: "TEXTILE / COTTON",  pct: "11%", dest: "Industrial Fiber" },
                ].map((m) => (
                  <div key={m.label} className="flex items-center justify-between gap-4">
                    <span className="text-[9px] font-mono font-bold tracking-wider text-white/40 uppercase">{m.label}</span>
                    <span className="text-[9px] font-mono text-[#D9A441]">{m.pct}</span>
                    <span className="text-[9px] font-mono text-white/25 flex-1 text-right">{m.dest}</span>
                  </div>
                ))}
              </div>

              <Link href="/recycling">
                <span
                  className="
                    inline-flex items-center gap-2 text-[10px] font-black tracking-[0.2em] uppercase font-mono
                    text-[#2F6B45] group-hover:text-[#D9A441]
                    transition-colors duration-[220ms]
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  ACCESS SPRINGS LOGISTICS
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </motion.div>

            {/* BEDS — right column, top row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08, duration: 0.38, ease: MECHANICAL }}
              className="
                bg-[#071826] border border-[#2F6B45]/30 hover:border-[#2F6B45]
                p-8 flex flex-col gap-4
                transition-colors duration-[220ms] group
              "
              style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
              data-testid="card-program-beds"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <BedDouble className="w-4 h-4 text-[#2F6B45]" />
                  <span className="text-[11px] font-black tracking-[0.22em] text-white uppercase font-display">BEDS</span>
                  <span className="text-[#D9A441] font-black">//</span>
                  <span className="text-[9px] font-black tracking-[0.18em] text-[#2F6B45] uppercase font-mono">EMERGENCY LOGISTICS</span>
                </div>
                <div className="h-px bg-[#2F6B45]/30 mt-3" />
              </div>

              <p className="text-white/60 text-sm leading-relaxed flex-1">
                Recovered materials are thoroughly inspected, sanitized, and deployed directly to families in crisis via our Coordinated Entry referral networks. Kernovate's BEDS program serves housing agencies, shelters, and case workers across McLean County.
              </p>

              <Link href="/beds">
                <span
                  className="
                    inline-flex items-center gap-2 text-[10px] font-black tracking-[0.2em] uppercase font-mono
                    text-[#2F6B45] group-hover:text-[#D9A441]
                    transition-colors duration-[220ms]
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  BEDS LOGISTICS PORTAL
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </motion.div>

            {/* WORKS — right column, bottom row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.16, duration: 0.38, ease: MECHANICAL }}
              className="
                bg-[#071826] border border-[#2F6B45]/30 hover:border-[#2F6B45]
                p-8 flex flex-col gap-4
                transition-colors duration-[220ms] group
              "
              style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
              data-testid="card-program-works"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <HardHat className="w-4 h-4 text-[#2F6B45]" />
                  <span className="text-[11px] font-black tracking-[0.22em] text-white uppercase font-display">WORKS</span>
                  <span className="text-[#D9A441] font-black">//</span>
                  <span className="text-[9px] font-black tracking-[0.18em] text-[#2F6B45] uppercase font-mono">WORKFORCE PATHWAYS</span>
                </div>
                <div className="h-px bg-[#2F6B45]/30 mt-3" />
              </div>

              <p className="text-white/60 text-sm leading-relaxed flex-1">
                Low-barrier green employment. Trainees design and run real sorting loops and machinery, building transferable technical skills. A direct path from acute crisis to stable self-sufficiency under one organizational roof.
              </p>

              <Link href="/works">
                <span
                  className="
                    inline-flex items-center gap-2 text-[10px] font-black tracking-[0.2em] uppercase font-mono
                    text-[#2F6B45] group-hover:text-[#D9A441]
                    transition-colors duration-[220ms]
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  WORKS PATHWAY INFO
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FOUNDER VIDEO ─────────────────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[10px] font-black tracking-[0.25em] text-primary/50 uppercase font-mono">Founder's Statement</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="relative overflow-hidden bg-black aspect-video">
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

            <div className="mt-12 border border-[#2F6B45]/40 bg-[#071826] p-8 text-center">
              <p className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase mb-3 font-mono">BEDS // Emergency Logistics</p>
              <h3 className="font-display font-bold text-xl text-white mb-3">Partner with BEDS</h3>
              <p className="text-white/60 mb-6 max-w-md mx-auto text-sm">
                Housing agencies and case workers can submit referrals directly through our partner portal.
              </p>
              <a
                href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex items-center gap-2
                  border border-[#2F6B45] bg-[#2F6B45]/10 hover:bg-[#2F6B45]
                  text-white font-black py-3 px-6
                  text-xs tracking-widest uppercase
                  transition-colors duration-[220ms]
                "
                style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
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
