import { Link } from "wouter";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import {
  ArrowRight, Recycle, BedDouble, HardHat, RotateCcw, ArrowDown,
  Truck, Building2, ClipboardCheck, Heart,
} from "lucide-react";
import { ImpactTicker } from "@/components/ImpactTicker";

/* ─────────────────────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────────────────────── */
const programs = [
  {
    label: "SPRINGS",
    sub: "LANDFILL DIVERSION",
    icon: Recycle,
    href: "/recycling",
    cta: "Schedule Pickup",
    status: "OPERATIONAL",
    statusColor: "#6FA34D",
    body: "Deconstruction and material recovery that diverts mattresses and box springs from McLean County landfills. The operational revenue engine that funds BEDS and WORKS.",
    metric: { val: "90%", label: "Material Recovery Rate" },
  },
  {
    label: "BEDS",
    sub: "EMERGENCY LOGISTICS",
    icon: BedDouble,
    href: "/beds",
    cta: "Submit Referral",
    status: "ACTIVE INTAKE",
    statusColor: "#C4818C",
    body: "Recovered mattresses are inspected, sanitized, and deployed to households in crisis through a referral network of Continuum of Care agencies and shelters.",
    metric: { val: "48hr", label: "Avg. Delivery Window" },
  },
  {
    label: "WORKS",
    sub: "WORKFORCE PATHWAYS",
    icon: HardHat,
    href: "/works",
    cta: "View Pathways",
    status: "ENROLLING",
    statusColor: "#4A8BC9",
    body: "Stable employment and green job training for individuals transitioning out of homelessness, addiction recovery, and incarceration. A direct path from crisis to self-sufficiency.",
    metric: { val: "Lvl 1", label: "OSHA Certification Track" },
  },
];

const continuum = [
  { id: "01", label: "MATTRESS INPUT",       sub: "Waste Stream Intake",     desc: "Residential and commercial mattress collection across McLean County through scheduled pickups.", loop: false },
  { id: "02", label: "SPRINGS RECOVERY",     sub: "Material Deconstruction", desc: "90% of each unit deconstructed into recovered steel, foam, and fiber for regional processors.", loop: false },
  { id: "03", label: "MATERIAL VALUE",       sub: "Revenue Generation",      desc: "Recovered materials sold to processors. Operational revenue funds social reinvestment programs.", loop: false },
  { id: "04", label: "BEDS DEPLOYMENT",      sub: "Emergency Logistics",     desc: "Inspected mattresses delivered to households in crisis through agency-referral networks.", loop: false },
  { id: "05", label: "WORKS EMPLOYMENT",     sub: "Workforce Pipeline",      desc: "Green job training and stable employment for individuals transitioning out of crisis.", loop: false },
  { id: "↺",  label: "SELF-SUSTAINING LOOP", sub: "Closed-Loop System",      desc: "Revenue from SPRINGS funds BEDS and WORKS — a civic infrastructure model that scales without dependency on grants alone.", loop: true },
];

const journeySteps = [
  { id: "01", icon: Truck,          label: "COLLECTION", sub: "Residential & Commercial", desc: "Scheduled pickup across McLean County. Every unit kept out of the landfill.", color: "#C9A276" },
  { id: "02", icon: Building2,      label: "FACILITY",   sub: "Kernovate Operations Hub", desc: "Each mattress is logged, photographed, and assessed on arrival.",               color: "#4A8BC9" },
  { id: "03", icon: ClipboardCheck, label: "INSPECTION", sub: "Condition Assessment",     desc: "Material grade determines the pathway — recovery or premium BEDS refurbishment.", color: "#6FA34D" },
];

const journeyOutcomes = [
  { id: "04A", icon: Recycle,   label: "MATERIAL RECOVERY",  sub: "SPRINGS Program", desc: "Steel, foam, and fiber sold to regional processors — the revenue engine that funds it all.", color: "#6FA34D" },
  { id: "04B", icon: BedDouble, label: "BEDS REFURBISHMENT", sub: "BEDS Program",    desc: "Sanitized, certified mattresses deployed to families in crisis within 48 hours.",          color: "#C9879A" },
];

/* ─────────────────────────────────────────────────────────────────────────────
   SHARED ANIMATION PRESET — editorial fade + barely-there lift
───────────────────────────────────────────────────────────────────────────── */
const FADE_UP = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.55, ease: "easeOut" },
} as const;

/* ─────────────────────────────────────────────────────────────────────────────
   TABBED PROGRAMS SECTION
───────────────────────────────────────────────────────────────────────────── */
function ProgramsTabbed() {
  const [active, setActive] = useState(0);
  const program = programs[active];

  return (
    <section className="py-20 md:py-28 bg-surface-base relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        <motion.p {...FADE_UP} className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-10">
          Integrated Program Infrastructure
        </motion.p>

        {/* Tab strip */}
        <div className="flex border-b border-white/10 relative">
          {programs.map((p, i) => (
            <button
              key={p.label}
              onClick={() => setActive(i)}
              data-testid={`tab-program-${p.label.toLowerCase()}`}
              className={`relative flex flex-col items-start px-6 py-4 transition-colors duration-300 text-left ${
                active === i ? "text-white" : "text-white/30 hover:text-white/60"
              }`}
            >
              <span className="text-sm font-black tracking-widest uppercase">{p.label}</span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-white/25 mt-0.5 hidden sm:block">{p.sub}</span>
              {active === i && (
                <motion.div
                  layoutId="program-tab-line"
                  className="absolute bottom-0 left-0 right-0 h-[2px]"
                  style={{ backgroundColor: p.statusColor }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab content — cross-fade */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.32, ease: "easeOut" }}
            className="border border-t-0 border-white/08"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">

              {/* Body */}
              <div className="lg:col-span-8 px-8 py-10 lg:border-r border-white/08">
                <div className="flex items-center gap-3 mb-6">
                  <program.icon className="w-4 h-4" style={{ color: program.statusColor }} />
                  <span className="text-xs font-mono uppercase tracking-widest" style={{ color: program.statusColor }}>
                    {program.status}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: program.statusColor }} />
                </div>
                <p className="text-base text-white/55 leading-relaxed max-w-xl">{program.body}</p>
              </div>

              {/* Metric + CTA */}
              <div className="lg:col-span-4 flex flex-col">
                <div className="px-8 py-8 border-b border-white/08 flex-1">
                  <p className="text-[10px] font-mono text-white/30 uppercase tracking-widest mb-3">{program.metric.label}</p>
                  <p className="text-5xl font-black font-mono text-white">{program.metric.val}</p>
                </div>
                <div className="px-8 py-6">
                  <Link href={program.href}>
                    <button
                      data-testid={`button-tab-${program.label.toLowerCase()}`}
                      className="w-full inline-flex items-center justify-center gap-2 text-white font-black py-3.5 px-6 text-sm tracking-wide uppercase transition-opacity hover:opacity-85"
                      style={{ backgroundColor: program.statusColor }}
                    >
                      {program.cta}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </Link>
                </div>
              </div>

            </div>
          </motion.div>
        </AnimatePresence>

      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   DUAL MISSION SPLIT SECTION
───────────────────────────────────────────────────────────────────────────── */
function DualMissionSection() {
  return (
    <section className="relative overflow-hidden border-y border-white/08">
      <div className="flex flex-col lg:flex-row">

        {/* LEFT — Circular Engine */}
        <motion.div
          {...FADE_UP}
          className="springs-panel flex-1 relative bg-[#071a0e] flex flex-col justify-center px-8 md:px-12 py-20 overflow-hidden"
        >
          <div
            className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
            style={{ background: "rgba(111,163,77,0.08)" }}
          />

          {/* Animated spring coil — compresses on card hover */}
          <div className="absolute top-4 right-6 pointer-events-none" style={{ filter: "drop-shadow(0 0 12px rgba(34,197,94,0.45))" }}>
            <svg className="springs-icon" width="72" height="180" viewBox="0 0 72 180" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transformOrigin: "bottom center" }}>
              {/* Top plate */}
              <line x1="10" y1="8" x2="62" y2="8" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round"/>
              <line x1="36" y1="8" x2="36" y2="20" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round"/>
              {/* Coil — 6 loops via alternating C curves */}
              <path d="M36,20 C68,20 68,40 36,40" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M36,40 C4,40 4,60 36,60"   stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M36,60 C68,60 68,80 36,80"  stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M36,80 C4,80 4,100 36,100"  stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M36,100 C68,100 68,120 36,120" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M36,120 C4,120 4,140 36,140"   stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M36,140 C68,140 68,160 36,160"  stroke="#22c55e" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7"/>
              {/* Bottom connector + plate */}
              <line x1="36" y1="160" x2="36" y2="172" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round"/>
              <line x1="10" y1="172" x2="62" y2="172" stroke="#22c55e" strokeWidth="3.5" strokeLinecap="round"/>
            </svg>
          </div>

          <p className="text-[11px] font-mono tracking-widest uppercase mb-4" style={{ color: "rgba(111,163,77,0.65)" }}>
            SPRINGS PROGRAM — CIRCULAR ECONOMY
          </p>
          <h2 className="font-display font-black text-3xl md:text-4xl text-white uppercase leading-tight mb-5">
            THE CIRCULAR<br />
            <span style={{ color: "#6FA34D" }}>ENGINE</span>
          </h2>
          <p className="text-base leading-relaxed mb-8 max-w-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
            Every mattress collected becomes a revenue-generating resource. Steel, foam, and fiber fund the entire social ecosystem Kernovate sustains. No grants required.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { val: "90%", label: "Material Recovery Rate" },
              { val: "$40", label: "Per Unit Collected" },
            ].map(item => (
              <div key={item.label} className="p-4" style={{ border: "1px solid rgba(111,163,77,0.20)" }}>
                <p className="text-2xl font-black font-mono" style={{ color: "#6FA34D" }}>{item.val}</p>
                <p className="text-[10px] font-mono uppercase tracking-widest mt-1" style={{ color: "rgba(255,255,255,0.30)" }}>{item.label}</p>
              </div>
            ))}
          </div>

          <Link href="/recycling">
            <button
              data-testid="button-dual-springs"
              className="inline-flex items-center gap-2 font-black py-3.5 px-7 text-sm tracking-wide uppercase text-white transition-opacity hover:opacity-80"
              style={{ background: "#6FA34D" }}
            >
              <Recycle className="w-4 h-4" />
              Schedule a Pickup
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>

        {/* Divider */}
        <div className="w-px bg-white/06 hidden lg:block" />

        {/* MIDDLE — Human Impact (BEDS) */}
        <motion.div
          {...FADE_UP}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
          className="beds-panel flex-1 relative bg-[#1a0c12] flex flex-col justify-center px-8 md:px-12 py-20 overflow-hidden"
        >
          <div
            className="absolute -top-32 -right-32 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
            style={{ background: "rgba(201,135,154,0.08)" }}
          />
          {/* Animated heart — always beating */}
          <div className="absolute top-5 right-6 pointer-events-none" style={{ filter: "drop-shadow(0 0 14px rgba(244,63,94,0.50))" }}>
            <svg className="beds-icon" width="130" height="120" viewBox="0 0 130 120" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transformOrigin: "50% 55%" }}>
              {/* Outer heart */}
              <path
                d="M65,108 C18,78 4,42 32,20 C46,9 62,18 65,34 C68,18 84,9 98,20 C126,42 112,78 65,108Z"
                stroke="#f43f5e" strokeWidth="2.5" fill="rgba(244,63,94,0.10)" strokeLinejoin="round"
              />
              {/* Inner highlight arc */}
              <path
                d="M65,90 C38,68 28,48 42,33 C48,27 56,28 62,35"
                stroke="#f43f5e" strokeWidth="1.5" fill="none" opacity="0.35" strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="text-[11px] font-mono tracking-widest uppercase mb-4" style={{ color: "rgba(201,135,154,0.65)" }}>
            BEDS PROGRAM — EMERGENCY LOGISTICS
          </p>
          <h2 className="font-display font-black text-3xl md:text-4xl text-white uppercase leading-tight mb-5">
            THE HUMAN<br />
            <span style={{ color: "#C9879A" }}>IMPACT</span>
          </h2>
          <p className="text-base leading-relaxed mb-8 max-w-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
            Inspected and sanitized mattresses are deployed to families in crisis — through agency referrals, within 48 hours, at no cost to the family. No family turned away.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { val: "48hr", label: "Avg. Delivery Window" },
              { val: "$0",   label: "Cost to Families" },
            ].map(item => (
              <div key={item.label} className="p-4" style={{ border: "1px solid rgba(201,135,154,0.20)" }}>
                <p className="text-2xl font-black font-mono" style={{ color: "#C9879A" }}>{item.val}</p>
                <p className="text-[10px] font-mono uppercase tracking-widest mt-1" style={{ color: "rgba(255,255,255,0.30)" }}>{item.label}</p>
              </div>
            ))}
          </div>

          <a
            href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="button-dual-beds"
          >
            <button
              className="inline-flex items-center gap-2 font-black py-3.5 px-6 text-sm tracking-wide uppercase transition-colors"
              style={{ border: "1.5px solid rgba(201,135,154,0.45)", color: "#C9879A" }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(201,135,154,0.10)";
                (e.currentTarget as HTMLElement).style.color = "white";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.color = "#C9879A";
              }}
            >
              <BedDouble className="w-4 h-4" />
              Submit Referral
              <ArrowRight className="w-4 h-4" />
            </button>
          </a>
        </motion.div>

        {/* Divider */}
        <div className="w-px bg-white/06 hidden lg:block" />

        {/* RIGHT — Workforce Pathway (WORKS) */}
        <motion.div
          {...FADE_UP}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.2 }}
          className="works-panel flex-1 relative bg-[#0c1220] flex flex-col justify-center px-8 md:px-12 py-20 overflow-hidden"
        >
          <div
            className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
            style={{ background: "rgba(74,139,201,0.08)" }}
          />
          {/* Animated gear + ascending team — gear spins on hover, team rises */}
          <div className="absolute top-4 right-4 pointer-events-none" style={{ filter: "drop-shadow(0 0 12px rgba(59,130,246,0.45))" }}>
            <svg width="140" height="160" viewBox="0 0 140 160" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Three ascending team figures */}
              <g className="works-team-group">
                {/* Person 1 — left, lowest */}
                <circle cx="22" cy="52" r="9" stroke="#3b82f6" strokeWidth="2" fill="rgba(59,130,246,0.12)"/>
                <line x1="22" y1="61" x2="22" y2="78" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="12" y1="68" x2="32" y2="68" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="22" y1="78" x2="14" y2="90" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="22" y1="78" x2="30" y2="90" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                {/* Person 2 — center, mid */}
                <circle cx="70" cy="36" r="9" stroke="#3b82f6" strokeWidth="2" fill="rgba(59,130,246,0.12)"/>
                <line x1="70" y1="45" x2="70" y2="62" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="60" y1="52" x2="80" y2="52" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="70" y1="62" x2="62" y2="74" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="70" y1="62" x2="78" y2="74" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                {/* Person 3 — right, highest */}
                <circle cx="118" cy="20" r="9" stroke="#3b82f6" strokeWidth="2" fill="rgba(59,130,246,0.15)"/>
                <line x1="118" y1="29" x2="118" y2="46" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="108" y1="36" x2="128" y2="36" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="118" y1="46" x2="110" y2="58" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                <line x1="118" y1="46" x2="126" y2="58" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round"/>
                {/* Ascending step line */}
                <polyline points="4,92 40,92 40,76 96,76 96,60 136,60" stroke="#3b82f6" strokeWidth="1.5" fill="none" opacity="0.4" strokeDasharray="4 2"/>
              </g>
              {/* Central gear — rotates on hover */}
              <g className="works-gear-group">
                {/* Outer ring */}
                <circle cx="70" cy="125" r="28" stroke="#3b82f6" strokeWidth="2" fill="rgba(59,130,246,0.06)"/>
                {/* Hub */}
                <circle cx="70" cy="125" r="10" stroke="#3b82f6" strokeWidth="2" fill="rgba(59,130,246,0.12)"/>
                {/* 8 teeth — thick radial lines just outside the circle */}
                <line x1="70" y1="93"  x2="70" y2="85"  stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="70" y1="157" x2="70" y2="149" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="98" y1="125" x2="106" y2="125" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="42" y1="125" x2="34" y2="125"  stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="89.8" y1="105.2" x2="95.6" y2="99.4" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="50.2" y1="144.8" x2="44.4" y2="150.6" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="89.8" y1="144.8" x2="95.6" y2="150.6" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
                <line x1="50.2" y1="105.2" x2="44.4" y2="99.4"   stroke="#3b82f6" strokeWidth="5" strokeLinecap="round"/>
              </g>
            </svg>
          </div>

          <p className="text-[11px] font-mono tracking-widest uppercase mb-4" style={{ color: "rgba(74,139,201,0.65)" }}>
            WORKS PROGRAM — WORKFORCE PATHWAYS
          </p>
          <h2 className="font-display font-black text-3xl md:text-4xl text-white uppercase leading-tight mb-5">
            THE WORKFORCE<br />
            <span style={{ color: "#4A8BC9" }}>PATHWAY</span>
          </h2>
          <p className="text-base leading-relaxed mb-8 max-w-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
            Stable employment and green job training for individuals transitioning out of homelessness, addiction recovery, and incarceration. A direct path from crisis to self-sufficiency.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-8">
            {[
              { val: "OSHA", label: "Certification Track" },
              { val: "Lvl 1", label: "Entry Pathway" },
            ].map(item => (
              <div key={item.label} className="p-4" style={{ border: "1px solid rgba(74,139,201,0.20)" }}>
                <p className="text-2xl font-black font-mono" style={{ color: "#4A8BC9" }}>{item.val}</p>
                <p className="text-[10px] font-mono uppercase tracking-widest mt-1" style={{ color: "rgba(255,255,255,0.30)" }}>{item.label}</p>
              </div>
            ))}
          </div>

          <Link href="/works">
            <button
              data-testid="button-dual-works"
              className="inline-flex items-center gap-2 font-black py-3.5 px-6 text-sm tracking-wide uppercase transition-colors"
              style={{ border: "1.5px solid rgba(74,139,201,0.45)", color: "#4A8BC9" }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.background = "rgba(74,139,201,0.10)";
                (e.currentTarget as HTMLElement).style.color = "white";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.background = "transparent";
                (e.currentTarget as HTMLElement).style.color = "#4A8BC9";
              }}
            >
              <HardHat className="w-4 h-4" />
              View Pathways
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>

      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MATTRESS JOURNEY TIMELINE
───────────────────────────────────────────────────────────────────────────── */
function MattressJourneySection() {
  return (
    <section className="py-24 md:py-36 bg-[#030d16] relative overflow-hidden border-t border-white/08">
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        <motion.div {...FADE_UP} className="mb-16 md:mb-20">
          <p className="text-[11px] font-mono tracking-widest uppercase mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>
            Operational Model — Step by Step
          </p>
          <h2 className="font-display font-black text-4xl md:text-6xl text-white uppercase leading-tight">
            THE JOURNEY OF<br />
            <span style={{ color: "#F5E6C4" }}>A MATTRESS</span>
          </h2>
          <p className="text-lg mt-4 max-w-xl leading-relaxed" style={{ color: "rgba(255,255,255,0.48)" }}>
            From your front door to a family's bedroom — or back into the material economy. Every step purposeful, every unit accounted for.
          </p>
        </motion.div>

        {/* Steps 1–3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/06 mb-0">
          {journeySteps.map((step, i) => (
            <motion.div
              key={step.id}
              {...FADE_UP}
              transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.1 }}
              className="bg-[#030d16] p-8 relative group hover:bg-[#071219] transition-colors duration-300"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-6"
                style={{ background: `${step.color}18`, border: `1.5px solid ${step.color}45` }}
              >
                <step.icon className="w-4 h-4" style={{ color: step.color }} />
              </div>
              <span className="text-[10px] font-mono font-black mb-3 block" style={{ color: step.color }}>{step.id}</span>
              <p className="text-sm font-black tracking-widest uppercase text-white mb-1">{step.label}</p>
              <p className="text-[10px] font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(255,255,255,0.28)" }}>{step.sub}</p>
              <div className="h-px mb-4" style={{ background: "rgba(255,255,255,0.06)" }} />
              <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.48)" }}>{step.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Fork label */}
        <motion.div
          {...FADE_UP}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.35 }}
          className="flex flex-col items-center py-8"
        >
          <div className="w-px h-8" style={{ background: "rgba(255,255,255,0.12)" }} />
          <div
            className="px-5 py-2 my-3"
            style={{ border: "1px solid rgba(255,255,255,0.10)", background: "rgba(255,255,255,0.02)" }}
          >
            <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.30)" }}>
              INSPECTION ROUTES TO ONE OF TWO OUTCOMES
            </span>
          </div>
          <div className="w-px h-6" style={{ background: "rgba(255,255,255,0.12)" }} />
        </motion.div>

        {/* Outcomes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/06">
          {journeyOutcomes.map((outcome, i) => (
            <motion.div
              key={outcome.id}
              {...FADE_UP}
              transition={{ duration: 0.55, ease: "easeOut", delay: 0.45 + i * 0.1 }}
              className="relative overflow-hidden bg-[#030d16] group hover:bg-[#071219] transition-colors duration-300"
            >
              <div className="h-0.5 w-full" style={{ background: outcome.color }} />
              <div className="p-8">
                <div className="flex items-center gap-3 mb-5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: `${outcome.color}15`, border: `1.5px solid ${outcome.color}45` }}
                  >
                    <outcome.icon className="w-4 h-4" style={{ color: outcome.color }} />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: `${outcome.color}88` }}>
                      {outcome.id} — {outcome.sub}
                    </p>
                    <p className="text-sm font-black tracking-widest uppercase text-white mt-0.5">{outcome.label}</p>
                  </div>
                </div>
                <div className="h-px mb-5" style={{ background: `${outcome.color}15` }} />
                <p className="text-base leading-relaxed" style={{ color: "rgba(255,255,255,0.52)" }}>{outcome.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   HOME PAGE
───────────────────────────────────────────────────────────────────────────── */
export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const panelParallax = useTransform(heroScroll, [0, 1], [0, -28]);

  return (
    <div className="flex flex-col bg-surface-base">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section ref={heroRef} className="relative min-h-[90vh] flex items-center bg-surface-card overflow-hidden">
        {/* grid */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* single ambient glow */}
        <div
          className="absolute top-0 right-0 w-[560px] h-[560px] rounded-full blur-[130px] pointer-events-none"
          style={{ background: "rgba(111,163,77,0.055)" }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20 md:py-32 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

            {/* Left: copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2.5 border border-white/12 px-3 py-1.5 mb-10">
                <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                <span className="text-[13px] font-mono text-white/45 tracking-widest uppercase">
                  A McLean County social enterprise — Recycling. Housing. Employment.
                </span>
              </div>

              <h1 className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-[6rem] leading-[0.95] text-white uppercase tracking-tight mb-8">
                RETHINK<br />
                WASTE.<br />
                <span className="text-gold-pale">REBUILD</span><br />
                <span className="text-gold-pale">LIVES.</span>
              </h1>

              <p className="text-base md:text-lg text-white/60 mb-10 leading-relaxed max-w-xl">
                McLean County's integrated mattress recovery infrastructure. A closed-loop civic system for environmental diversion, emergency housing logistics, and workforce reintegration.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/recycling">
                  <button
                    data-testid="button-hero-springs"
                    className="group bg-springs hover:bg-springs/85 text-white font-black py-3.5 px-6 transition-all flex items-center gap-3 text-sm tracking-wide uppercase"
                  >
                    <Recycle className="w-4 h-4" />
                    Schedule a Pickup
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <Link href="/beds">
                  <button
                    data-testid="button-hero-beds"
                    className="group border border-white/20 hover:border-white/40 text-white/60 hover:text-white font-bold py-3.5 px-6 transition-all flex items-center gap-3 text-sm tracking-wide uppercase"
                  >
                    <BedDouble className="w-4 h-4" />
                    BEDS Referral Portal
                  </button>
                </Link>
                <Link href="/works">
                  <button
                    data-testid="button-hero-works"
                    className="group border border-white/20 hover:border-white/40 text-white/60 hover:text-white font-bold py-3.5 px-6 transition-all flex items-center gap-3 text-sm tracking-wide uppercase"
                  >
                    <HardHat className="w-4 h-4" />
                    WORKS Pathways
                  </button>
                </Link>
              </div>
            </motion.div>

            {/* Right: status panel — subtle parallax */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: "easeOut", delay: 0.15 }}
              style={{ y: panelParallax }}
              className="lg:col-span-5 hidden lg:block"
            >
              <div className="border border-white/10 bg-surface-base/80 backdrop-blur-sm">
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/08 bg-white/03">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                    <span className="text-[13px] font-mono text-white/40 tracking-widest uppercase">System Status</span>
                  </div>
                  <span className="text-xs font-mono text-white/25">KERNOVATE-01</span>
                </div>

                {[
                  { module: "SPRINGS", status: "OPERATIONAL",  color: "#6FA34D" },
                  { module: "BEDS",    status: "ACTIVE INTAKE", color: "#C4818C" },
                  { module: "WORKS",   status: "ENROLLING",    color: "#4A8BC9" },
                ].map((row) => (
                  <div key={row.module} className="flex items-center justify-between px-5 py-4 border-b border-white/06 last:border-b-0">
                    <div className="flex items-center gap-3">
                      <div className="w-px h-5 bg-white/15" />
                      <span className="text-sm font-bold text-white tracking-widest uppercase">{row.module}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: row.color }} />
                      <span className="text-xs font-mono tracking-widest" style={{ color: row.color }}>{row.status}</span>
                    </div>
                  </div>
                ))}

                <div className="px-5 py-4 border-t border-white/08 bg-white/02">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Jurisdiction", val: "McLean County" },
                      { label: "Class",        val: "501(c)(3) Nonprofit" },
                      { label: "Model",        val: "Circular Recovery" },
                      { label: "Region",       val: "Bloomington-Normal" },
                    ].map((item) => (
                      <div key={item.label}>
                        <p className="text-xs font-mono text-white/30 uppercase mb-0.5">{item.label}</p>
                        <p className="text-sm font-mono text-white/60">{item.val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-white/06 flex items-center justify-between">
                  <span className="text-xs font-mono text-white/20">EIN: 41-2681068</span>
                  <span className="text-xs font-mono text-white/20">EST. 2024</span>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* ── IMPACT TELEMETRY ─────────────────────────────────────────────── */}
      <ImpactTicker />

      {/* ── DUAL MISSION SPLIT ───────────────────────────────────────────── */}
      <DualMissionSection />

      {/* ── SYSTEM CONTINUUM DIAGRAM ─────────────────────────────────────── */}
      <section className="py-20 md:py-32 bg-[#030d16] relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div {...FADE_UP} className="mb-16">
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-4">Operational Model</p>
            <h2 className="font-display font-black text-4xl md:text-6xl text-white uppercase leading-tight">
              THE KERNOVATE<br />
              <span className="text-gold-pale">CONTINUUM</span>
            </h2>
            <p className="text-lg text-white/50 mt-5 max-w-xl leading-relaxed">
              A closed-loop civic recovery system. Each module feeds the next — waste diverted becomes housing stabilized becomes workforce employed.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/08">
            {continuum.map((node, i) => (
              <motion.div
                key={node.id}
                {...FADE_UP}
                transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.07 }}
                className={`bg-surface-card p-7 flex flex-col gap-4 relative hover:bg-[#0f1d2e] transition-colors duration-300 ${node.loop ? "border border-gold-pale/25" : ""}`}
                data-testid={`card-continuum-${i + 1}`}
              >
                <div className="flex items-start justify-between">
                  <span className={`text-3xl font-black font-mono leading-none ${node.loop ? "text-gold-pale" : "text-white/15"}`}>
                    {node.id}
                  </span>
                  {i < continuum.length - 1 ? (
                    <ArrowDown className="w-3.5 h-3.5 rotate-[-45deg] md:rotate-0 lg:rotate-[-45deg] text-white/20" />
                  ) : (
                    <RotateCcw className="w-4 h-4 text-gold-pale/40" />
                  )}
                </div>
                <div>
                  <p className={`text-sm font-black tracking-widest uppercase leading-tight mb-1 ${node.loop ? "text-gold-pale" : "text-white"}`}>
                    {node.label}
                  </p>
                  <p className="text-xs font-mono text-white/30 tracking-widest uppercase">{node.sub}</p>
                </div>
                <div className="h-px bg-white/08" />
                <p className="text-base text-white/50 leading-relaxed flex-1">{node.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/08" />
            <span className="text-xs font-mono text-white/20 uppercase tracking-widest">
              Waste → Recovery → Revenue → Housing → Workforce → Repeat
            </span>
            <div className="h-px flex-1 bg-white/08" />
          </div>
        </div>
      </section>

      {/* ── TABBED PROGRAM MODULES ────────────────────────────────────────── */}
      <ProgramsTabbed />

      {/* ── MATTRESS JOURNEY TIMELINE ─────────────────────────────────────── */}
      <MattressJourneySection />

      {/* ── FOUNDER STATEMENT ─────────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-[#030d16] relative overflow-hidden border-t border-white/08">
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            <motion.div {...FADE_UP} className="lg:col-span-7">
              <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-8">Founder's Statement</p>
              <div className="relative overflow-hidden bg-black aspect-video border border-white/10">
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
            </motion.div>

            <motion.div {...FADE_UP} transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }} className="lg:col-span-5">
              <div className="border border-white/10 bg-surface-base">
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/08 bg-white/03">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                    <span className="text-[13px] font-mono text-white/40 tracking-widest uppercase">BEDS — Referral Intake</span>
                  </div>
                  <BedDouble className="w-4 h-4 text-white/25" />
                </div>

                <div className="px-6 py-6">
                  <h3 className="font-display font-black text-2xl text-white uppercase leading-tight mb-4">
                    Partner with<br />
                    <span className="text-beds">BEDS Program</span>
                  </h3>
                  <p className="text-base text-white/50 leading-relaxed mb-6">
                    Referral-based emergency bed deployment for McLean County. Housing agencies and certified case workers submit requests through the partner portal. No family turned away.
                  </p>

                  {[
                    { label: "Access Model",    val: "Agency referral only" },
                    { label: "Response Window", val: "24–48 hours" },
                    { label: "Service Area",    val: "McLean County, IL" },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-3 border-b border-white/06 last:border-b-0">
                      <span className="text-xs font-mono text-white/30 uppercase tracking-widest">{row.label}</span>
                      <span className="text-sm font-semibold text-white/70">{row.val}</span>
                    </div>
                  ))}

                  <a
                    href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-springs hover:bg-springs/85 text-white font-black py-4 px-6 transition-all text-sm tracking-wide uppercase"
                    data-testid="button-beds-referral"
                  >
                    Submit Agency Referral
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="mt-4 border border-white/06 px-6 py-4">
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Mattress Recycling Program</p>
                <Link href="/recycling">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-white/50 hover:text-white transition-colors uppercase tracking-wide">
                    Schedule a Pickup — $40/unit
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

    </div>
  );
}
