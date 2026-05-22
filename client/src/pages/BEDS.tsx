import { Link } from "wouter";
import { ImpactTicker } from "@/components/ImpactTicker";
import { ArrowRight, Building2, BedDouble } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function BEDS() {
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
            <div className="flex items-center gap-2 mb-4">
              <BedDouble className="w-5 h-5 text-[#2F6B45]" />
              <span className="text-sm font-black tracking-[0.22em] text-white uppercase">BEDS</span>
              <span className="text-[#2F6B45] font-black text-lg">//</span>
              <span className="text-[11px] font-black tracking-[0.18em] text-[#2F6B45] uppercase">EMERGENCY LOGISTICS</span>
            </div>
            <h1 className="font-display font-black text-3xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight mb-5 max-w-3xl">
              Beds Emergency<br />
              <span className="text-[#C6A64F]">Delivery Service</span>
            </h1>
            <p className="text-base text-white/60 max-w-2xl font-mono leading-relaxed">
              Inspection, sanitization, and emergency delivery of recovered mattresses to households in crisis across McLean County through a verified referral network.
            </p>
          </motion.div>
        </div>
      </div>

      <ImpactTicker variant="beds" />

      {/* ── MAIN CONTENT ──────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid lg:grid-cols-2 gap-12 items-start">

          {/* left: narrative */}
          <div>
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1 bg-[#2F6B45]/30" />
              <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">More Than a Bed</span>
              <div className="h-px flex-1 bg-[#2F6B45]/30" />
            </div>

            <div className="space-y-5 text-white/60 text-sm leading-relaxed font-mono mb-8">
              <p>
                For many families in crisis, a bed is a luxury they cannot afford. Children sleep on floors, sofas, or shared spaces — affecting their health, education, and long-term stability.
              </p>
              <p>
                Every mattress delivered through BEDS begins as a community drop-off or commercial pickup processed through <strong className="text-white">SPRINGS Landfill Diversion</strong> — closing the loop between waste diversion and crisis response.
              </p>
              <p>
                The BEDS program takes recovered mattresses, professionally inspects and sanitizes them, and delivers them directly to households in need identified by our partner agencies within the Continuum of Care network.
              </p>
            </div>

            {/* need help callout */}
            <div
              className="border border-[#C6A64F]/40 bg-[#C6A64F]/5 p-5 rounded-sm mb-6"
              data-testid="text-need-help"
            >
              <p className="text-[10px] font-black tracking-[0.2em] text-[#C6A64F] uppercase mb-2">Household in Crisis</p>
              <div className="h-px bg-[#C6A64F]/20 mb-3" />
              <p className="text-xs text-white/50 font-mono leading-relaxed">
                If you or someone you know needs a bed, please submit a referral request through one of our housing partner agencies. We do not accept direct requests — all deliveries are coordinated through verified case workers.
              </p>
            </div>
          </div>

          {/* right: agency portal */}
          <div className="border border-[#2F6B45]/40 rounded-sm overflow-hidden">
            <div className="bg-[#2F6B45]/10 border-b border-[#2F6B45]/40 px-5 py-3">
              <span className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase">Agency Portal // Partner Access</span>
            </div>

            <div className="p-6 bg-[#071826] space-y-6">
              <div>
                <p className="text-[10px] font-black tracking-[0.18em] text-white uppercase mb-2" data-testid="text-housing-partners">Housing Partners</p>
                <p className="text-xs text-white/50 font-mono leading-relaxed">
                  Are you a housing agency, shelter, or case worker? Access our referral portal to schedule a delivery or warehouse pickup for your clients. All requests are triaged within 48 hours.
                </p>
              </div>

              <div className="h-px bg-[#2F6B45]/20" />

              <div className="flex flex-col gap-3">
                <Link href="/referral-portal">
                  <Button
                    data-testid="link-referral-portal"
                    className="w-full rounded-sm bg-[#2F6B45] hover:bg-[#2F6B45]/80 text-white font-black text-xs tracking-widest uppercase gap-2"
                  >
                    <Building2 className="w-4 h-4" />
                    Agency Referral Portal
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>

                <a
                  href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <button className="w-full border border-white/20 hover:border-[#2F6B45] text-white/60 hover:text-white font-black py-3 px-5 rounded-sm transition-all text-xs tracking-widest uppercase flex items-center justify-center gap-2">
                    External Referral Form
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </a>
              </div>

              <div className="h-px bg-[#2F6B45]/20" />

              {/* continuum link */}
              <div>
                <p className="text-[10px] font-black tracking-[0.18em] text-[#2F6B45] uppercase mb-2">Part of the Continuum</p>
                <p className="text-[10px] text-white/40 font-mono leading-relaxed mb-3">
                  Clients stabilized through BEDS may be referred into the WORKS Workforce Pathways program for employment training.
                </p>
                <Link href="/works">
                  <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-[0.15em] uppercase text-[#2F6B45] hover:text-white transition-colors">
                    Learn about WORKS
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
