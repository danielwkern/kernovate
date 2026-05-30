import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, HardHat, ShieldCheck, TrendingUp, Recycle, BedDouble } from "lucide-react";

const BLUE       = "#4d8fc4";
const SLATE      = "#141920";
const SLATE_HERO = "#181e28";
const SLATE_CARD = "#1a2030";
const HEADING    = "#e8ecf0";
const BODY       = "#8aa0b8";
const MUTED      = "#5a6a7a";

const PATH_BG     = "rgba(77,143,196,0.07)";
const PATH_BORDER = "rgba(77,143,196,0.15)";

const pipeline = [
  { step: "01", label: "CRISIS INTAKE",    sub: "Identified by COC agencies, shelters, or partner referrals",       icon: ShieldCheck },
  { step: "02", label: "HOUSING SECURED",  sub: "Stable housing through BEDS Emergency Logistics delivery",          icon: BedDouble },
  { step: "03", label: "WORKS TRAINING",   sub: "Green job training inside SPRINGS deconstruction operations",       icon: HardHat },
  { step: "04", label: "SELF-SUFFICIENCY", sub: "Permanent local employment and community reintegration",            icon: TrendingUp },
];

const certifications = [
  { title: "OSHA 10-Hour Safety",     desc: "Occupational safety fundamentals required for all facility operations." },
  { title: "Forklift Operation",      desc: "Certified operation of material handling equipment within the warehouse." },
  { title: "Material Handling",       desc: "Steel, foam, and fiber stream sorting, processing, and quality control." },
  { title: "Logistics Coordination",  desc: "Pickup scheduling, route management, and delivery network operations." },
];

const populations = [
  { label: "Transitional Housing",  body: "Individuals moving out of emergency shelters, transitional housing programs, or chronic homelessness into stable living situations." },
  { label: "Addiction Recovery",    body: "People in active recovery programs who need stable employment as part of their long-term reintegration plan." },
  { label: "Post-Incarceration",    body: "Individuals reintegrating from incarceration who face significant barriers to conventional employment and need a verified pathway." },
];

export default function Works() {
  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: SLATE }}>

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div
        className="relative border-b py-16 md:py-28 overflow-hidden"
        style={{ backgroundColor: SLATE_HERO, borderColor: "rgba(77,143,196,0.12)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(${BLUE} 1px, transparent 1px), linear-gradient(90deg, ${BLUE} 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>

            {/* launch badge */}
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 mb-6"
              style={{
                background: "rgba(77,143,196,0.1)",
                border: "1px solid rgba(77,143,196,0.2)",
              }}
            >
              <span className="w-1.5 h-1.5 animate-pulse inline-block" style={{ backgroundColor: BLUE }} />
              <span className="text-xs font-mono tracking-widest uppercase" style={{ color: BLUE }}>Launching Q2 2026</span>
            </div>

            <p className="text-[13px] font-mono tracking-widest uppercase mb-5" style={{ color: MUTED }}>
              WORKS // WORKFORCE PATHWAYS
            </p>

            <h1
              className="font-display font-black text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight leading-tight mb-6 max-w-3xl"
              style={{ color: HEADING }}
            >
              Green Jobs.<br />
              <span style={{ color: BLUE }}>Real Pathways.</span>
            </h1>

            <p className="text-lg max-w-2xl leading-relaxed mb-10" style={{ color: BODY }}>
              Stable employment and green job training for individuals transitioning from homelessness, addiction recovery, and incarceration — operating inside the SPRINGS material recovery facility.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact">
                <button
                  data-testid="button-works-refer"
                  className="inline-flex items-center gap-3 font-black py-4 px-8 transition-all text-base tracking-wide uppercase hover:opacity-90"
                  style={{ backgroundColor: BLUE, color: "#0d1a26" }}
                >
                  Refer Someone
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/contact">
                <button
                  data-testid="button-works-partner"
                  className="inline-flex items-center gap-3 font-bold py-4 px-8 transition-all text-base tracking-wide uppercase hover:opacity-80"
                  style={{ border: "1px solid rgba(255,255,255,0.15)", color: HEADING, background: "transparent" }}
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
          <h2 className="text-3xl font-black uppercase tracking-tight mb-3" style={{ color: HEADING }}>
            The Pathway
          </h2>
          <p className="text-base mb-12 max-w-2xl leading-relaxed" style={{ color: BODY }}>
            From crisis identification to permanent employment — four stages within a single integrated continuum.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px" style={{ backgroundColor: PATH_BORDER }}>
            {pipeline.map((stage, i) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-7 flex flex-col gap-5"
                style={{ background: PATH_BG, border: `1px solid ${PATH_BORDER}` }}
                data-testid={`continuum-step-${i}`}
              >
                <div className="flex items-end justify-between">
                  <span className="text-5xl font-black font-mono leading-none" style={{ color: BLUE }}>{stage.step}</span>
                  <stage.icon className="w-5 h-5" style={{ color: MUTED }} />
                </div>
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight mb-2" style={{ color: HEADING }}>
                    {stage.label}
                  </h3>
                </div>
                <p className="text-base leading-relaxed" style={{ color: BODY }}>{stage.sub}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── OPERATIONAL MODEL ─────────────────────────────────────────── */}
        <section>
          <div className="grid lg:grid-cols-2 gap-16 items-start">

            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight mb-8" style={{ color: HEADING }}>
                Operational Model
              </h2>

              <div className="space-y-5 text-base leading-relaxed" style={{ color: BODY }}>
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
            <div className="overflow-hidden" style={{ border: "1px solid rgba(77,143,196,0.18)" }}>
              <div
                className="border-b px-6 py-4 flex items-center justify-between"
                style={{ backgroundColor: "rgba(77,143,196,0.06)", borderColor: "rgba(77,143,196,0.14)" }}
              >
                <p className="text-[13px] font-mono tracking-widest uppercase" style={{ color: MUTED }}>Certification Track</p>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 animate-pulse inline-block" style={{ backgroundColor: BLUE }} />
                  <span className="text-xs font-mono tracking-widest" style={{ color: BLUE }}>Enrolling</span>
                </div>
              </div>

              <div className="divide-y" style={{ borderColor: "rgba(77,143,196,0.08)" }}>
                {certifications.map((cert, i) => (
                  <motion.div
                    key={cert.title}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.07 }}
                    className="p-6 flex items-start gap-5"
                    style={{ backgroundColor: SLATE_CARD }}
                    data-testid={`metric-works-cert-${i}`}
                  >
                    <span className="text-2xl font-black font-mono flex-shrink-0 leading-none" style={{ color: "rgba(77,143,196,0.25)" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h4 className="text-base font-bold mb-1.5" style={{ color: HEADING }}>{cert.title}</h4>
                      <p className="text-base leading-relaxed" style={{ color: BODY }}>{cert.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* ── WHO WE SERVE ──────────────────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black uppercase tracking-tight mb-3" style={{ color: HEADING }}>
            Who We Serve
          </h2>
          <p className="text-base mb-12 max-w-2xl leading-relaxed" style={{ color: BODY }}>
            WORKS is a low-barrier employment program designed for individuals facing significant obstacles to conventional employment.
          </p>

          <div className="grid md:grid-cols-3 gap-px" style={{ backgroundColor: PATH_BORDER }}>
            {populations.map((p, i) => (
              <motion.div
                key={p.label}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-8 transition-all"
                style={{ background: PATH_BG, border: `1px solid ${PATH_BORDER}` }}
                data-testid={`card-population-${i}`}
              >
                <h3 className="text-xl font-bold mb-4" style={{ color: HEADING }}>{p.label}</h3>
                <div className="h-px mb-5" style={{ backgroundColor: "rgba(77,143,196,0.12)" }} />
                <p className="text-base leading-relaxed" style={{ color: BODY }}>{p.body}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── PARTNER CTA ───────────────────────────────────────────────── */}
        <section className="overflow-hidden" style={{ border: "1px solid rgba(77,143,196,0.18)" }}>
          <div
            className="border-b px-6 py-4"
            style={{ backgroundColor: "rgba(77,143,196,0.06)", borderColor: "rgba(77,143,196,0.14)" }}
          >
            <p className="text-[13px] font-mono tracking-widest uppercase" style={{ color: MUTED }}>Get Involved</p>
          </div>
          <div className="p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8" style={{ backgroundColor: SLATE_CARD }}>
            <div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-3" style={{ color: HEADING }}>
                Ready to Build This Together?
              </h3>
              <p className="text-base max-w-lg leading-relaxed" style={{ color: BODY }}>
                Whether you're a referring agency, an employer looking to hire program graduates, or a community partner — reach out to get started.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Link href="/contact">
                <button
                  data-testid="button-works-cta-refer"
                  className="inline-flex items-center gap-3 font-black py-4 px-7 transition-all text-base tracking-wide uppercase hover:opacity-90"
                  style={{ backgroundColor: BLUE, color: "#0d1a26" }}
                >
                  Refer Someone
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/contact">
                <button
                  data-testid="button-works-cta-partner"
                  className="inline-flex items-center gap-3 font-bold py-4 px-7 transition-all text-base tracking-wide uppercase hover:opacity-80"
                  style={{ border: "1px solid rgba(255,255,255,0.15)", color: HEADING, background: "transparent" }}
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
