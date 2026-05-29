import { Link } from "wouter";
import { ImpactTicker } from "@/components/ImpactTicker";
import { ArrowRight, Building2, BedDouble, ExternalLink, Clock, MapPin, Users } from "lucide-react";
import { motion } from "framer-motion";

export default function BEDS() {
  return (
    <div className="min-h-screen bg-surface-base pb-24">

      {/* ── HERO — action first ───────────────────────────────────────────── */}
      <div className="relative bg-surface-card border-b border-white/10 py-16 md:py-28 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(#6FA34D 1px, transparent 1px), linear-gradient(90deg, #6FA34D 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* metadata — quiet */}
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-5">
              BEDS // EMERGENCY LOGISTICS
            </p>

            <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-tight mb-6 max-w-3xl">
              Beds Emergency<br />
              <span className="text-beds">Delivery Service</span>
            </h1>

            <p className="text-lg text-white/65 max-w-2xl leading-relaxed mb-8">
              BEDS connects donated mattresses with households in crisis across McLean County — through direct resident donations and partner agency referrals. Two paths. One mission.
            </p>

            {/* TWO ENTRY PATHS */}
            <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">

              {/* Path 1: Donate a Bed */}
              <div className="border border-white/15 bg-white/03 p-6 flex flex-col gap-4">
                <div>
                  <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest mb-2">For Residents</p>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">Donate a Bed</h3>
                </div>
                <p className="text-base text-white/60 leading-relaxed flex-1">
                  Have a clean, usable mattress? We'll inspect, sanitize, and deliver it to a family in crisis — at no cost to you.
                </p>
                <Link href="/schedule-pickup" data-testid="button-donate-bed">
                  <button className="w-full border border-white/20 hover:border-white/45 text-white font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
                    <BedDouble className="w-4 h-4" />
                    Donate a Mattress
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
              </div>

              {/* Path 2: Refer a Client */}
              <div className="border border-springs/35 bg-springs/08 p-6 flex flex-col gap-4">
                <div>
                  <p className="text-xs font-mono text-springs uppercase tracking-widest mb-2">For Partner Agencies</p>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">Refer a Client</h3>
                </div>
                <p className="text-base text-white/60 leading-relaxed flex-1">
                  Case worker at a housing agency, shelter, or social services org? Submit a referral to coordinate bed delivery for a household in crisis.
                </p>
                <Link href="/referral-portal" data-testid="button-refer-client">
                  <button className="w-full bg-beds hover:bg-beds/90 text-surface-base font-black py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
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
                  <item.icon className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
                  <span className="text-sm text-white/45 font-mono">{item.text}</span>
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
            <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-8">
              How It Works
            </h2>

            <div className="space-y-5 text-base text-white/65 leading-relaxed mb-10">
              <p>
                For many families in crisis, a bed is a luxury they cannot afford. Children sleep on floors, sofas, or shared spaces — affecting their health, education, and long-term stability.
              </p>
              <p>
                Every mattress delivered through BEDS begins as a community drop-off or commercial pickup processed through <strong className="text-white font-semibold">SPRINGS Landfill Diversion</strong> — closing the loop between waste diversion and crisis response.
              </p>
              <p>
                The BEDS program takes recovered mattresses, professionally inspects and sanitizes them, and delivers them directly to households in need — identified by partner agencies within the Continuum of Care network.
              </p>
            </div>

            {/* household in crisis callout */}
            <div
              className="border border-white/12 bg-white/03 p-6"
              data-testid="text-need-help"
            >
              <p className="text-[13px] font-mono text-white/40 tracking-widest uppercase mb-3">Household in Crisis</p>
              <p className="text-base text-white/60 leading-relaxed">
                If you or someone you know needs a bed, please contact one of our partner housing agencies. We do not accept direct public requests — all deliveries are coordinated through verified case workers.
              </p>
            </div>
          </div>

          {/* right: agency intake panel */}
          <div className="border border-white/10 overflow-hidden">
            <div className="bg-white/04 border-b border-white/10 px-6 py-4 flex items-center justify-between">
              <p className="text-[13px] font-mono text-white/40 tracking-widest uppercase">Agency Portal</p>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-beds animate-pulse inline-block" />
                <span className="text-xs font-mono text-beds tracking-widest">Active Intake</span>
              </div>
            </div>

            <div className="p-6 bg-surface-base space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-2" data-testid="text-housing-partners">
                  Housing Partners
                </h3>
                <p className="text-base text-white/55 leading-relaxed">
                  Are you a housing agency, shelter, or case worker? Submit a referral to schedule a bed delivery for your clients. All requests are triaged within 48 hours.
                </p>
              </div>

              <div className="h-px bg-white/08" />

              {/* intake details */}
              {[
                { label: "Access Model", val: "Agency referral only" },
                { label: "Response Time", val: "24–48 hours" },
                { label: "Service Area", val: "McLean County, IL" },
                { label: "Cost to Client", val: "No charge" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-white/40 font-mono">{row.label}</span>
                  <span className="text-sm font-semibold text-white/80">{row.val}</span>
                </div>
              ))}

              <div className="h-px bg-white/08" />

              <div className="flex flex-col gap-3">
                <Link href="/referral-portal">
                  <button
                    data-testid="link-referral-portal"
                    className="w-full bg-springs hover:bg-springs/85 text-white font-black py-4 transition-all flex items-center justify-center gap-3 text-base tracking-wide uppercase"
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
                  <button className="w-full border border-white/15 hover:border-white/35 text-white/60 hover:text-white font-bold py-3.5 px-5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
                    External Referral Form
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </a>
              </div>
            </div>

            {/* continuum link */}
            <div className="px-6 py-5 border-t border-white/08 bg-surface-card">
              <p className="text-base text-white/40 leading-relaxed mb-3">
                Clients stabilized through BEDS may be referred into the WORKS Workforce Pathways program for employment training.
              </p>
              <Link href="/works">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white transition-colors uppercase tracking-wide">
                  Learn about WORKS
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ── WHO WE SERVE ──────────────────────────────────────────────────── */}
      <div className="border-t border-white/06 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex items-center gap-4 mb-12">
            <div className="h-px flex-1 bg-white/08" />
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Who We Serve</p>
            <div className="h-px flex-1 bg-white/08" />
          </div>

          <p className="text-base text-white/45 text-center mb-12 max-w-2xl mx-auto leading-relaxed">
            BEDS serves households in crisis identified by partner agencies — shelters, Continuum of Care organizations, and social services programs. The following cases are representative; details are anonymized to protect privacy.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/08">

            {/* Case 1 */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
              data-testid="story-family-transition"
            >
              <div>
                <p className="text-xs font-mono text-beds uppercase tracking-widest mb-2">Family in Transition</p>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest">Bloomington, IL · 2024</p>
              </div>
              <div className="h-px bg-white/08" />
              <p className="text-base text-white/65 leading-relaxed">
                A family of four moving from emergency shelter into permanent housing. Parents and two children had no sleeping surfaces in their new unit. Agency caseworker submitted a BEDS referral — two twin mattresses and one full were delivered within 72 hours of lease start.
              </p>
              <div className="mt-auto pt-2">
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest">Referred through: CoC housing agency</p>
              </div>
            </motion.div>

            {/* Case 2 */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
              data-testid="story-workforce-reentry"
            >
              <div>
                <p className="text-xs font-mono text-beds uppercase tracking-widest mb-2">Workforce Re-Entry</p>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest">Normal, IL · 2024</p>
              </div>
              <div className="h-px bg-white/08" />
              <p className="text-base text-white/65 leading-relaxed">
                An individual transitioning from supervised housing into independent living following completion of a re-entry program. No furniture of any kind in the new apartment. BEDS provided an immediate sleeping surface — the individual later enrolled in WORKS workforce training.
              </p>
              <div className="mt-auto pt-2">
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest">Referred through: Re-entry services org.</p>
              </div>
            </motion.div>

            {/* Case 3 */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.16 }}
              className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
              data-testid="story-single-parent"
            >
              <div>
                <p className="text-xs font-mono text-beds uppercase tracking-widest mb-2">Single-Parent Household</p>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest">McLean County · 2024</p>
              </div>
              <div className="h-px bg-white/08" />
              <p className="text-base text-white/65 leading-relaxed">
                A single mother with two young children relocating to safe housing after leaving a crisis situation. A priority BEDS referral was submitted by her advocate — delivery was coordinated within 24 hours to align with the family's move-in date.
              </p>
              <div className="mt-auto pt-2">
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest">Referred through: Domestic violence resource center</p>
              </div>
            </motion.div>

          </div>

          <div className="mt-12 border border-white/08 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-base text-white/40 font-mono leading-relaxed max-w-2xl">
              All BEDS deliveries are coordinated through verified partner agencies. If you represent a housing agency or social services organization and want to become a referral partner, contact us.
            </p>
            <Link href="/referral-portal" className="flex-shrink-0">
              <button className="inline-flex items-center gap-2 bg-beds hover:bg-beds/90 text-surface-base font-black py-3.5 px-7 transition-all text-sm tracking-wide uppercase whitespace-nowrap">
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
