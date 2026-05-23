import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, HardHat, ShieldCheck, TrendingUp, Recycle, BedDouble } from "lucide-react";

const pipeline = [
  {
    step: "01",
    label: "CRISIS INTAKE",
    sub: "Identified by COC agencies, shelters, or partner referrals",
    icon: ShieldCheck,
  },
  {
    step: "02",
    label: "HOUSING SECURED",
    sub: "Stable housing through BEDS Emergency Logistics delivery",
    icon: BedDouble,
  },
  {
    step: "03",
    label: "WORKS TRAINING",
    sub: "Green job training inside SPRINGS deconstruction operations",
    icon: HardHat,
  },
  {
    step: "04",
    label: "SELF-SUFFICIENCY",
    sub: "Permanent local employment and community reintegration",
    icon: TrendingUp,
  },
];

const certifications = [
  { title: "OSHA 10-Hour Safety", desc: "Occupational safety fundamentals required for all facility operations." },
  { title: "Forklift Operation", desc: "Certified operation of material handling equipment within the warehouse." },
  { title: "Material Handling", desc: "Steel, foam, and fiber stream sorting, processing, and quality control." },
  { title: "Logistics Coordination", desc: "Pickup scheduling, route management, and delivery network operations." },
];

const populations = [
  {
    label: "Transitional Housing",
    body: "Individuals moving out of emergency shelters, transitional housing programs, or chronic homelessness into stable living situations.",
  },
  {
    label: "Addiction Recovery",
    body: "People in active recovery programs who need stable employment as part of their long-term reintegration plan.",
  },
  {
    label: "Post-Incarceration",
    body: "Individuals reintegrating from incarceration who face significant barriers to conventional employment and need a verified pathway.",
  },
];

export default function Works() {
  return (
    <div className="min-h-screen bg-[#071826] pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative bg-[#040f18] border-b border-white/10 py-16 md:py-28 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(#1E6FA8 1px, transparent 1px), linear-gradient(90deg, #1E6FA8 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* launch status — status indicator only, green used correctly */}
            <div className="inline-flex items-center gap-2 border border-white/15 px-3 py-1.5 mb-6">
              <span className="w-1.5 h-1.5 bg-[#C6A64F] animate-pulse inline-block" />
              <span className="text-xs font-mono text-white/50 tracking-widest uppercase">Launching Q2 2026</span>
            </div>

            {/* metadata — quiet */}
            <p className="text-xs font-mono text-white/35 tracking-widest uppercase mb-5">
              WORKS // WORKFORCE PATHWAYS
            </p>

            <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-tight mb-6 max-w-3xl">
              Green Jobs.<br />
              <span className="text-[#C6A64F]">Real Pathways.</span>
            </h1>

            <p className="text-lg text-white/65 max-w-2xl leading-relaxed mb-10">
              Stable employment and green job training for individuals transitioning from homelessness, addiction recovery, and incarceration — operating inside the SPRINGS material recovery facility.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact">
                <button
                  data-testid="button-works-refer"
                  className="inline-flex items-center gap-3 bg-[#1E6FA8] hover:bg-[#1E6FA8]/85 text-white font-black py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  Refer Someone
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/contact">
                <button
                  data-testid="button-works-partner"
                  className="inline-flex items-center gap-3 border border-white/25 hover:border-white/50 text-white font-bold py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  Partner With Us
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-20 md:space-y-28">

        {/* ── PATHWAY PROGRESSION ───────────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
            The Pathway
          </h2>
          <p className="text-base text-white/50 mb-12 max-w-2xl leading-relaxed">
            From crisis identification to permanent employment — four stages within a single integrated continuum.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/08">
            {pipeline.map((stage, i) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#040f18] border border-white/08 p-7 flex flex-col gap-5"
                data-testid={`continuum-step-${i}`}
              >
                {/* step number — large, authoritative */}
                <div className="flex items-end justify-between">
                  <span className="text-5xl font-black text-white/10 font-mono leading-none">
                    {stage.step}
                  </span>
                  <stage.icon className="w-5 h-5 text-white/30" />
                </div>

                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">
                    {stage.label}
                  </h3>
                  {/* connector arrow between steps */}
                  {i < pipeline.length - 1 && (
                    <span className="hidden lg:block text-white/20 text-lg font-bold absolute right-0 top-1/2">→</span>
                  )}
                </div>

                <p className="text-sm text-white/50 leading-relaxed">{stage.sub}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── OPERATIONAL MODEL ─────────────────────────────────────────── */}
        <section>
          <div className="grid lg:grid-cols-2 gap-16 items-start">

            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-8">
                Operational Model
              </h2>

              <div className="space-y-5 text-base text-white/65 leading-relaxed">
                <p>
                  WORKS trainees are not doing peripheral volunteer tasks. They are operating inside the SPRINGS deconstruction facility — managing raw material intake, running deconstruction machinery, sorting recovered steel, foam, and fiber streams, and executing scheduling within the pickup and delivery network.
                </p>
                <p>
                  Every unit processed by a WORKS trainee directly funds the BEDS Emergency Logistics program. The model is self-reinforcing: environmental revenue creates employment that creates housing stability.
                </p>
                <p>
                  Trainees complete a structured certification pathway before transitioning to permanent local employment.
                </p>
              </div>
            </div>

            {/* certification track */}
            <div className="border border-white/10 overflow-hidden">
              <div className="bg-white/04 border-b border-white/10 px-6 py-4 flex items-center justify-between">
                <p className="text-xs font-mono text-white/40 tracking-widest uppercase">Certification Track</p>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#1E6FA8] animate-pulse inline-block" />
                  <span className="text-xs font-mono text-[#1E6FA8] tracking-widest">Enrolling</span>
                </div>
              </div>

              <div className="divide-y divide-white/08">
                {certifications.map((cert, i) => (
                  <motion.div
                    key={cert.title}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.07 }}
                    className="p-6 bg-[#071826] flex items-start gap-5"
                    data-testid={`metric-works-cert-${i}`}
                  >
                    <span className="text-2xl font-black text-white/10 font-mono flex-shrink-0 leading-none">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h4 className="text-base font-bold text-white mb-1.5">{cert.title}</h4>
                      <p className="text-sm text-white/50 leading-relaxed">{cert.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* ── WHO WE SERVE ──────────────────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
            Who We Serve
          </h2>
          <p className="text-base text-white/50 mb-12 max-w-2xl leading-relaxed">
            WORKS is a low-barrier employment program designed for individuals facing significant obstacles to conventional employment.
          </p>

          <div className="grid md:grid-cols-3 gap-px bg-white/08">
            {populations.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-[#071826] border border-white/08 hover:border-white/18 p-8 transition-all"
                data-testid={`card-population-${i}`}
              >
                <h3 className="text-xl font-bold text-white mb-4">{p.label}</h3>
                <div className="h-px bg-white/08 mb-5" />
                <p className="text-base text-white/55 leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── PARTNER CTA ───────────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/04 border-b border-white/10 px-6 py-4">
            <p className="text-xs font-mono text-white/35 tracking-widest uppercase">Get Involved</p>
          </div>
          <div className="p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-3">
                Ready to Build This Together?
              </h3>
              <p className="text-base text-white/55 max-w-lg leading-relaxed">
                Whether you're a referring agency, an employer looking to hire program graduates, or a community partner — reach out to get started.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Link href="/contact">
                <button
                  data-testid="button-works-cta-refer"
                  className="inline-flex items-center gap-3 bg-[#1E6FA8] hover:bg-[#1E6FA8]/85 text-white font-black py-4 px-7 transition-all text-base tracking-wide uppercase"
                >
                  Refer Someone
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/contact">
                <button
                  data-testid="button-works-cta-partner"
                  className="inline-flex items-center gap-3 border border-white/25 hover:border-white/50 text-white font-bold py-4 px-7 transition-all text-base tracking-wide uppercase"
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
