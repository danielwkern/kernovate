import { MattressLayersExplorer } from "@/components/MattressLayersExplorer";
import { ImpactTicker } from "@/components/ImpactTicker";
import { CheckCircle2, Truck, Users, Building2, Warehouse, ArrowRight, Recycle } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

const benefits = [
  "Diverts Landfill Waste",
  "Recovers Valuable Materials",
  "Supports Local Families",
  "Funds WORKS Job Training",
];

const participants = [
  {
    icon: Users,
    title: "Individuals",
    body: "Drop off your old mattress at our facility or schedule a residential pickup for a small fee.",
  },
  {
    icon: Building2,
    title: "Property Managers",
    body: "We offer bulk pickup services for apartment complexes and hotels. Keep your property clean and green.",
  },
  {
    icon: Warehouse,
    title: "Retailers & Organizations",
    body: "Partner with us to offer recycling services to your customers when delivering new furniture.",
  },
];

export default function Recycling() {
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
        <div className="absolute inset-0 mix-blend-overlay opacity-10" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1920&q=80")', backgroundSize: 'cover', backgroundPosition: 'center' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <Recycle className="w-5 h-5 text-[#2F6B45]" />
              <span className="text-sm font-black tracking-[0.22em] text-white uppercase">SPRINGS</span>
              <span className="text-[#2F6B45] font-black text-lg">//</span>
              <span className="text-[11px] font-black tracking-[0.18em] text-[#2F6B45] uppercase">LANDFILL DIVERSION</span>
            </div>
            <h1 className="font-display font-black text-3xl md:text-5xl lg:text-6xl text-white uppercase tracking-tight mb-5 max-w-3xl">
              Deconstruction &amp;<br />
              <span className="text-[#C6A64F]">Material Recovery</span>
            </h1>
            <p className="text-base text-white/60 max-w-2xl font-mono leading-relaxed">
              Deconstruction and material recovery powering Kernovate's circular infrastructure model. SPRINGS is the operational revenue engine that funds BEDS and WORKS.
            </p>
          </motion.div>
        </div>
      </div>

      <ImpactTicker variant="recycling" />

      {/* ── MAIN CONTENT ──────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid lg:grid-cols-2 gap-12 items-start">

          {/* left: why recycle */}
          <div>
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1 bg-[#2F6B45]/30" />
              <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Why It Matters</span>
              <div className="h-px flex-1 bg-[#2F6B45]/30" />
            </div>

            <div className="space-y-5 text-white/60 text-sm leading-relaxed font-mono mb-8">
              <p>
                Every year, thousands of mattresses end up in McLean County landfills. They take up massive amounts of space, create air pockets that can trap dangerous gases, and jam heavy machinery.
              </p>
              <p>
                At Kernovate, we see things differently. Up to <strong className="text-white">90% of a mattress</strong> can be recycled. Steel springs, foam, wood, and fiber components are all reclaimed and given a new life through our deconstruction process.
              </p>
              <p>
                Recovered materials fund the full Kernovate continuum — <strong className="text-white">BEDS Emergency Logistics</strong> delivers sanitized mattresses to households in crisis, and <strong className="text-white">WORKS Workforce Pathways</strong> employs the people doing the work.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#2F6B45]/20">
              {benefits.map((item) => (
                <div key={item} className="flex items-center gap-3 bg-[#071826] border border-[#2F6B45]/30 p-4">
                  <CheckCircle2 className="w-4 h-4 text-[#2F6B45] flex-shrink-0" />
                  <span className="text-[10px] font-black tracking-[0.15em] text-white uppercase">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* right: who can participate + CTA */}
          <div className="border border-[#2F6B45]/40 rounded-sm overflow-hidden">
            <div className="bg-[#2F6B45]/10 border-b border-[#2F6B45]/40 px-5 py-3">
              <span className="text-[9px] font-black tracking-[0.22em] text-[#2F6B45] uppercase">Participation // Who We Accept</span>
            </div>

            <div className="divide-y divide-[#2F6B45]/20">
              {participants.map((p) => (
                <div key={p.title} className="flex gap-4 p-5 bg-[#071826]">
                  <div className="w-10 h-10 border border-[#2F6B45]/40 flex items-center justify-center flex-shrink-0 rounded-sm">
                    <p.icon className="w-4 h-4 text-[#2F6B45]" />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black tracking-[0.18em] text-white uppercase mb-1">{p.title}</h4>
                    <p className="text-xs text-white/50 font-mono leading-relaxed">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 bg-[#071826] border-t border-[#2F6B45]/30">
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-pickup"
                  className="w-full border border-[#2F6B45] bg-[#2F6B45] hover:bg-[#2F6B45]/80 text-white font-black py-4 rounded-sm transition-all flex items-center justify-center gap-2 text-xs tracking-widest uppercase"
                >
                  <Truck className="w-4 h-4" />
                  Schedule a Pickup — $30
                  <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
              <p className="text-center text-[10px] text-white/30 font-mono mt-3">
                Or call (309) 846-1070 for drop-off scheduling.
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* ── MATTRESS LAYERS EXPLORER ──────────────────────────────────────── */}
      <div className="border-t border-[#2F6B45]/20 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Technical Specification // Material Breakdown</span>
            <div className="h-px flex-1 bg-[#2F6B45]/30" />
          </div>
          <MattressLayersExplorer />
        </div>
      </div>

    </div>
  );
}
