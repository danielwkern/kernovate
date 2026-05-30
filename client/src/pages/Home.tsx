import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Recycle, BedDouble, HardHat, RotateCcw, ArrowDown } from "lucide-react";
import { ImpactTicker } from "@/components/ImpactTicker";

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
  {
    id: "01",
    label: "MATTRESS INPUT",
    sub: "Waste Stream Intake",
    desc: "Residential and commercial mattress collection across McLean County through scheduled pickups.",
    loop: false,
  },
  {
    id: "02",
    label: "SPRINGS RECOVERY",
    sub: "Material Deconstruction",
    desc: "90% of each unit deconstructed into recovered steel, foam, and fiber for regional processors.",
    loop: false,
  },
  {
    id: "03",
    label: "MATERIAL VALUE",
    sub: "Revenue Generation",
    desc: "Recovered materials sold to processors. Operational revenue funds social reinvestment programs.",
    loop: false,
  },
  {
    id: "04",
    label: "BEDS DEPLOYMENT",
    sub: "Emergency Logistics",
    desc: "Inspected mattresses delivered to households in crisis through agency-referral networks.",
    loop: false,
  },
  {
    id: "05",
    label: "WORKS EMPLOYMENT",
    sub: "Workforce Pipeline",
    desc: "Green job training and stable employment for individuals transitioning out of crisis.",
    loop: false,
  },
  {
    id: "↺",
    label: "SELF-SUSTAINING LOOP",
    sub: "Closed-Loop System",
    desc: "Revenue from SPRINGS funds BEDS and WORKS — a civic infrastructure model that scales without dependency on grants alone.",
    loop: true,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col bg-surface-base">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center bg-surface-card overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-springs/06 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20 md:py-32 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

            {/* left: main copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              {/* status badge — dot stays green; text is gray */}
              <div className="inline-flex items-center gap-2.5 border border-white/12 px-3 py-1.5 mb-10">
                <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                <span className="text-[13px] font-mono text-white/45 tracking-widest uppercase">
                  A McLean County social enterprise — Recycling. Housing. Employment.
                </span>
              </div>

              {/* headline */}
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

            {/* right: operational status panel */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="lg:col-span-5 hidden lg:block"
            >
              <div className="border border-white/10 bg-surface-base/80 backdrop-blur-sm">
                {/* panel header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/08 bg-white/03">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                    <span className="text-[13px] font-mono text-white/40 tracking-widest uppercase">System Status</span>
                  </div>
                  <span className="text-xs font-mono text-white/25">KERNOVATE-01</span>
                </div>

                {/* status rows — green is ONLY for status signals */}
                {[
                  { module: "SPRINGS", status: "OPERATIONAL", color: "#6FA34D" },
                  { module: "BEDS", status: "ACTIVE INTAKE", color: "#C4818C" },
                  { module: "WORKS", status: "ENROLLING", color: "#4A8BC9" },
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

                {/* system metadata */}
                <div className="px-5 py-4 border-t border-white/08 bg-white/02">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: "Jurisdiction", val: "McLean County" },
                      { label: "Class", val: "501(c)(3) Nonprofit" },
                      { label: "Model", val: "Circular Recovery" },
                      { label: "Region", val: "Bloomington-Normal" },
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

      {/* ── IMPACT TELEMETRY ───────────────────────────────────────────────── */}
      <ImpactTicker />

      {/* ── SYSTEM CONTINUUM DIAGRAM ───────────────────────────────────────── */}
      <section className="py-20 md:py-32 bg-[#030d16] relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="mb-16">
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-4">Operational Model</p>
            <h2 className="font-display font-black text-4xl md:text-6xl text-white uppercase leading-tight">
              THE KERNOVATE<br />
              <span className="text-gold-pale">CONTINUUM</span>
            </h2>
            <p className="text-lg text-white/50 mt-5 max-w-xl leading-relaxed">
              A closed-loop civic recovery system. Each module feeds the next — waste diverted becomes housing stabilized becomes workforce employed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/08">
            {continuum.map((node, i) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className={`bg-surface-card p-7 flex flex-col gap-4 relative ${node.loop ? "border border-gold-pale/25" : ""}`}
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

                <p className="text-base text-white/50 leading-relaxed flex-1">
                  {node.desc}
                </p>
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

      {/* ── OPERATIONAL PROGRAM MODULES ────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-surface-base relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-12">Integrated Program Infrastructure</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/08">
            {programs.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-surface-card hover:bg-[#060e18] flex flex-col gap-0 transition-all group"
                data-testid={`card-program-${p.label.toLowerCase()}`}
              >
                {/* module header */}
                <div className="px-7 pt-7 pb-5 border-b border-white/08">
                  <div className="flex items-center gap-2 mb-3">
                    <p.icon className="w-4 h-4 text-white/40" />
                    <span className="text-sm font-black tracking-widest text-white uppercase">{p.label}</span>
                    <span className="text-white/20 font-black text-sm">//</span>
                    <span className="text-[13px] font-mono text-white/35 tracking-widest uppercase">{p.sub}</span>
                  </div>
                  {/* status indicator — green is correct here, it's a system state */}
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 animate-pulse inline-block rounded-full" style={{ backgroundColor: p.statusColor }} />
                    <span className="text-xs font-mono tracking-widest" style={{ color: p.statusColor }}>{p.status}</span>
                  </div>
                </div>

                {/* module body */}
                <div className="px-7 py-6 flex-1">
                  <p className="text-base text-white/55 leading-relaxed">{p.body}</p>
                </div>

                {/* metric */}
                <div className="px-7 py-4 border-t border-white/08 bg-white/02">
                  <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-1">{p.metric.label}</p>
                  <p className="text-2xl font-black text-white font-mono">{p.metric.val}</p>
                </div>

                {/* CTA */}
                <div className="px-7 py-4 border-t border-white/06">
                  <Link href={p.href}>
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-white/50 group-hover:text-white transition-colors uppercase tracking-wide">
                      {p.cta}
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOUNDER STATEMENT ─────────────────────────────────────────────── */}
      <section className="py-20 md:py-28 bg-[#030d16] relative overflow-hidden border-t border-white/08">
        <div
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* left: video */}
            <div className="lg:col-span-7">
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
            </div>

            {/* right: BEDS referral panel */}
            <div className="lg:col-span-5">
              <div className="border border-white/10 bg-surface-base">
                {/* panel header */}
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
                    { label: "Access Model", val: "Agency referral only" },
                    { label: "Response Window", val: "24–48 hours" },
                    { label: "Service Area", val: "McLean County, IL" },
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

              {/* secondary link */}
              <div className="mt-4 border border-white/06 px-6 py-4">
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Mattress Recycling Program</p>
                <Link href="/recycling">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-white/50 hover:text-white transition-colors uppercase tracking-wide">
                    Schedule a Pickup — $40/unit
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
