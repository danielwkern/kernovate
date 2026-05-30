import { Link } from "wouter";
import { ImpactTicker } from "@/components/ImpactTicker";
import { ArrowRight, Building2, BedDouble, ExternalLink, Clock, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const ROSE   = "#C9879A";
const PLUM   = "#1e1a20";
const PLUM_CARD = "#231d25";
const HEADING = "#ece8ed";
const BODY    = "#a899b0";
const MUTED   = "#7a6e80";

export default function BEDS() {
  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: PLUM }}>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div
        className="relative border-b py-16 md:py-28 overflow-hidden"
        style={{ backgroundColor: "#241f25", borderColor: "rgba(201,135,154,0.12)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              `linear-gradient(${ROSE} 1px, transparent 1px), linear-gradient(90deg, ${ROSE} 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-[13px] font-mono tracking-widest uppercase mb-5" style={{ color: MUTED }}>
              BEDS // EMERGENCY LOGISTICS
            </p>

            <h1
              className="font-display font-black text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight leading-tight mb-6 max-w-3xl"
              style={{ color: HEADING }}
            >
              Beds Emergency<br />
              <span style={{ color: ROSE }}>Delivery Service</span>
            </h1>

            <p className="text-lg max-w-2xl leading-relaxed mb-8" style={{ color: BODY }}>
              BEDS connects donated mattresses with households in crisis across McLean County — through direct resident donations and partner agency referrals. Two paths. One mission.
            </p>

            {/* TWO ENTRY PATHS */}
            <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">

              {/* Path 1: Donate a Bed */}
              <div
                className="p-6 flex flex-col gap-4"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div>
                  <p className="text-[13px] font-mono uppercase tracking-widest mb-2" style={{ color: MUTED }}>For Residents</p>
                  <h3 className="text-xl font-black uppercase tracking-tight" style={{ color: HEADING }}>Donate a Bed</h3>
                </div>
                <p className="text-base leading-relaxed flex-1" style={{ color: BODY }}>
                  Have a clean, usable mattress? We'll inspect, sanitize, and deliver it to a family in crisis — at no cost to you.
                </p>
                <Link href="/schedule-pickup" data-testid="button-donate-bed">
                  <button
                    className="w-full font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-80"
                    style={{
                      border: `1.5px solid ${ROSE}`,
                      color: ROSE,
                      background: "transparent",
                    }}
                  >
                    <BedDouble className="w-4 h-4" />
                    Donate a Mattress
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
              </div>

              {/* Path 2: Refer a Client */}
              <div
                className="p-6 flex flex-col gap-4"
                style={{
                  background: "rgba(201,135,154,0.08)",
                  border: "1px solid rgba(201,135,154,0.22)",
                }}
              >
                <div>
                  <p className="text-[13px] font-mono uppercase tracking-widest mb-2" style={{ color: ROSE }}>For Partner Agencies</p>
                  <h3 className="text-xl font-black uppercase tracking-tight" style={{ color: HEADING }}>Refer a Client</h3>
                </div>
                <p className="text-base leading-relaxed flex-1" style={{ color: BODY }}>
                  Case worker at a housing agency, shelter, or social services org? Submit a referral to coordinate bed delivery for a household in crisis.
                </p>
                <Link href="/referral-portal" data-testid="button-refer-client">
                  <button
                    className="w-full font-black py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-90"
                    style={{ backgroundColor: ROSE, color: PLUM }}
                  >
                    <Building2 className="w-4 h-4" />
                    Agency Portal
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
              </div>
            </div>

            {/* intake info strip */}
            <div className="flex flex-col sm:flex-row gap-6 mt-6">
              {[
                { icon: Clock, text: "Requests triaged within 48 hours" },
                { icon: MapPin, text: "McLean County service area" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2">
                  <item.icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: MUTED }} />
                  <span className="text-sm font-mono" style={{ color: MUTED }}>{item.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <ImpactTicker variant="beds" />

      {/* ── MAIN CONTENT ──────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-start">

          {/* left: how it works */}
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tight mb-8" style={{ color: HEADING }}>
              How It Works
            </h2>

            <div className="space-y-5 text-base leading-relaxed mb-10" style={{ color: BODY }}>
              <p>
                For many families in crisis, a bed is a luxury they cannot afford. Children sleep on floors, sofas, or shared spaces — affecting their health, education, and long-term stability.
              </p>
              <p>
                Every mattress delivered through BEDS begins as a community drop-off or commercial pickup processed through <strong style={{ color: HEADING, fontWeight: 600 }}>SPRINGS Landfill Diversion</strong> — closing the loop between waste diversion and crisis response.
              </p>
              <p>
                The BEDS program takes recovered mattresses, professionally inspects and sanitizes them, and delivers them directly to households in need — identified by partner agencies within the Continuum of Care network.
              </p>
            </div>

            {/* household in crisis callout */}
            <div
              className="p-6"
              data-testid="text-need-help"
              style={{
                border: "1px solid rgba(255,255,255,0.09)",
                background: "rgba(255,255,255,0.025)",
              }}
            >
              <p className="text-[13px] font-mono tracking-widest uppercase mb-3" style={{ color: MUTED }}>Household in Crisis</p>
              <p className="text-base leading-relaxed" style={{ color: BODY }}>
                If you or someone you know needs a bed, please contact one of our partner housing agencies. We do not accept direct public requests — all deliveries are coordinated through verified case workers.
              </p>
            </div>
          </div>

          {/* right: agency intake panel */}
          <div
            className="overflow-hidden"
            style={{ border: "1px solid rgba(201,135,154,0.18)" }}
          >
            <div
              className="border-b px-6 py-4 flex items-center justify-between"
              style={{
                backgroundColor: "rgba(201,135,154,0.06)",
                borderColor: "rgba(201,135,154,0.14)",
              }}
            >
              <p className="text-[13px] font-mono tracking-widest uppercase" style={{ color: MUTED }}>Agency Portal</p>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 animate-pulse inline-block" style={{ backgroundColor: ROSE }} />
                <span className="text-xs font-mono tracking-widest" style={{ color: ROSE }}>Active Intake</span>
              </div>
            </div>

            <div className="p-6 space-y-6" style={{ backgroundColor: PLUM_CARD }}>
              <div>
                <h3 className="text-xl font-bold mb-2" data-testid="text-housing-partners" style={{ color: HEADING }}>
                  Housing Partners
                </h3>
                <p className="text-base leading-relaxed" style={{ color: BODY }}>
                  Are you a housing agency, shelter, or case worker? Submit a referral to schedule a bed delivery for your clients. All requests are triaged within 48 hours.
                </p>
              </div>

              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.07)" }} />

              {[
                { label: "Access Model", val: "Agency referral only" },
                { label: "Response Time", val: "24–48 hours" },
                { label: "Service Area", val: "McLean County, IL" },
                { label: "Cost to Client", val: "No charge" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5">
                  <span className="text-sm font-mono" style={{ color: MUTED }}>{row.label}</span>
                  <span className="text-sm font-semibold" style={{ color: HEADING }}>{row.val}</span>
                </div>
              ))}

              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.07)" }} />

              <div className="flex flex-col gap-3">
                <Link href="/referral-portal">
                  <button
                    data-testid="link-referral-portal"
                    className="w-full font-black py-4 transition-all flex items-center justify-center gap-3 text-base tracking-wide uppercase hover:opacity-90"
                    style={{ backgroundColor: ROSE, color: PLUM }}
                  >
                    <Building2 className="w-5 h-5" />
                    Agency Referral Portal
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>

                <a
                  href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <button
                    className="w-full font-bold py-3.5 px-5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-80"
                    style={{
                      border: "1px solid rgba(201,135,154,0.22)",
                      color: BODY,
                      background: "transparent",
                    }}
                  >
                    External Referral Form
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </a>
              </div>
            </div>

            {/* continuum link */}
            <div
              className="px-6 py-5 border-t"
              style={{
                backgroundColor: "#1c1820",
                borderColor: "rgba(201,135,154,0.10)",
              }}
            >
              <p className="text-base leading-relaxed mb-3" style={{ color: BODY }}>
                Clients stabilized through BEDS may be referred into the WORKS Workforce Pathways program for employment training.
              </p>
              <Link href="/works">
                <span
                  className="inline-flex items-center gap-2 text-sm font-bold transition-colors uppercase tracking-wide hover:opacity-80"
                  style={{ color: MUTED }}
                >
                  Learn about WORKS
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ── WHO WE SERVE ──────────────────────────────────────────────────── */}
      <div className="py-16 md:py-24" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex items-center gap-4 mb-12">
            <div className="h-px flex-1" style={{ backgroundColor: "rgba(201,135,154,0.10)" }} />
            <p className="text-[13px] font-mono uppercase tracking-widest" style={{ color: MUTED }}>Who We Serve</p>
            <div className="h-px flex-1" style={{ backgroundColor: "rgba(201,135,154,0.10)" }} />
          </div>

          <p className="text-base text-center mb-12 max-w-2xl mx-auto leading-relaxed" style={{ color: BODY }}>
            BEDS serves households in crisis identified by partner agencies — shelters, Continuum of Care organizations, and social services programs. The following cases are representative; details are anonymized to protect privacy.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px" style={{ backgroundColor: "rgba(201,135,154,0.07)" }}>

            {/* Case 1 */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-7 flex flex-col gap-5"
              style={{ backgroundColor: PLUM_CARD, border: "1px solid rgba(201,135,154,0.08)" }}
              data-testid="story-family-transition"
            >
              <div>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: ROSE }}>Family in Transition</p>
                <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.18)" }}>Bloomington, IL · 2024</p>
              </div>
              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
              <p className="text-base leading-relaxed" style={{ color: BODY }}>
                A family of four moving from emergency shelter into permanent housing. Parents and two children had no sleeping surfaces in their new unit. Agency caseworker submitted a BEDS referral — two twin mattresses and one full were delivered within 72 hours of lease start.
              </p>
              <div className="mt-auto pt-2">
                <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.18)" }}>Referred through: CoC housing agency</p>
              </div>
            </motion.div>

            {/* Case 2 */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="p-7 flex flex-col gap-5"
              style={{ backgroundColor: PLUM_CARD, border: "1px solid rgba(201,135,154,0.08)" }}
              data-testid="story-workforce-reentry"
            >
              <div>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: ROSE }}>Workforce Re-Entry</p>
                <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.18)" }}>Normal, IL · 2024</p>
              </div>
              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
              <p className="text-base leading-relaxed" style={{ color: BODY }}>
                An individual transitioning from supervised housing into independent living following completion of a re-entry program. No furniture of any kind in the new apartment. BEDS provided an immediate sleeping surface — the individual later enrolled in WORKS workforce training.
              </p>
              <div className="mt-auto pt-2">
                <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.18)" }}>Referred through: Re-entry services org.</p>
              </div>
            </motion.div>

            {/* Case 3 */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.16 }}
              className="p-7 flex flex-col gap-5"
              style={{ backgroundColor: PLUM_CARD, border: "1px solid rgba(201,135,154,0.08)" }}
              data-testid="story-single-parent"
            >
              <div>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: ROSE }}>Single-Parent Household</p>
                <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.18)" }}>McLean County · 2024</p>
              </div>
              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
              <p className="text-base leading-relaxed" style={{ color: BODY }}>
                A single mother with two young children relocating to safe housing after leaving a crisis situation. A priority BEDS referral was submitted by her advocate — delivery was coordinated within 24 hours to align with the family's move-in date.
              </p>
              <div className="mt-auto pt-2">
                <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.18)" }}>Referred through: Domestic violence resource center</p>
              </div>
            </motion.div>

          </div>

          <div
            className="mt-12 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            style={{ border: "1px solid rgba(201,135,154,0.14)" }}
          >
            <p className="text-base font-mono leading-relaxed max-w-2xl" style={{ color: BODY }}>
              All BEDS deliveries are coordinated through verified partner agencies. If you represent a housing agency or social services organization and want to become a referral partner, contact us.
            </p>
            <Link href="/referral-portal" className="flex-shrink-0">
              <button
                className="inline-flex items-center gap-2 font-black py-3.5 px-7 transition-all text-sm tracking-wide uppercase whitespace-nowrap hover:opacity-90"
                style={{ backgroundColor: ROSE, color: PLUM }}
              >
                Agency Portal
                <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
}
