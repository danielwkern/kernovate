import { MattressLayersExplorer } from "@/components/MattressLayersExplorer";
import { ImpactTicker } from "@/components/ImpactTicker";
import { CheckCircle2, Truck, Users, Building2, Warehouse, ArrowRight, AlertTriangle, Recycle, Package, Layers, FlaskConical, BedDouble } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

const whyStats = [
  { val: "80–120", unit: "years to decompose in landfill", note: "Mattresses contain mixed materials — steel, foam, fiber — that resist breakdown and create long-term landfill hazards." },
  { val: "20M+", unit: "discarded annually in the US", note: "20 million mattresses enter the US waste stream every year. Most end up in landfills despite being largely recyclable." },
  { val: "90%", unit: "of materials are recoverable", note: "Steel springs, foam, fiber, and cotton can all be processed into recovered commodity streams with real market value." },
  { val: "~70 lbs", unit: "average mattress weight", note: "Bulky size and weight means mattresses consume disproportionate landfill volume — and create illegal dumping incentives." },
];

const howItWorks = [
  {
    step: "01",
    icon: Truck,
    label: "Pickup or Drop-Off",
    desc: "Schedule a residential pickup ($40/unit) or drop off at our Bloomington facility ($15/piece). We also coordinate bulk commercial pickups for hotels, universities, and property managers.",
  },
  {
    step: "02",
    icon: CheckCircle2,
    label: "Intake & Inspection",
    desc: "Each unit is weighed, logged, and inspected upon arrival. Units that meet our condition standards are flagged for BEDS program redistribution. All others proceed to deconstruction.",
  },
  {
    step: "03",
    icon: Layers,
    label: "Deconstruction",
    desc: "Skilled workers disassemble each unit by hand — removing the border wire, cutting the fabric, and pulling the innerspring from the foam and fiber layers.",
  },
  {
    step: "04",
    icon: Package,
    label: "Material Separation",
    desc: "Steel springs are baled for scrap processors. Foam is separated by grade. Fiber, cotton, and wood are bundled for separate recovery streams.",
  },
  {
    step: "05",
    icon: FlaskConical,
    label: "Recycling Streams",
    desc: "Each material stream is sent to certified regional processors — steel to scrap yards, foam to foam recyclers, fiber to industrial buyers. Revenue from these sales funds BEDS and WORKS.",
  },
  {
    step: "06",
    icon: BedDouble,
    label: "BEDS Redistribution",
    desc: "Inspected mattresses that meet our quality standard are sanitized and redistributed through the BEDS emergency delivery program — closing the loop from waste to housing stability.",
  },
];

const participants = [
  {
    icon: Users,
    title: "Individuals & Residents",
    body: "Drop off your old mattress at our facility for $15/piece, or schedule a residential pickup for $40. We collect from McLean County homes, apartments, and storage units.",
  },
  {
    icon: Building2,
    title: "Property Managers",
    body: "We offer bulk pickup services for apartment complexes and multi-unit properties. Coordinate unit turnover cleanouts with our commercial team.",
  },
  {
    icon: Warehouse,
    title: "Hotels, Retailers & Organizations",
    body: "Large-volume commercial accounts receive documentation for compliance reporting. We integrate with your operations to minimize disruption.",
  },
];

export default function Recycling() {
  return (
    <div className="min-h-screen bg-surface-base pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative bg-surface-card border-b border-white/08 py-16 md:py-28 overflow-hidden">
        <div className="absolute inset-0 grid-texture pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-5">
              SPRINGS // Landfill Diversion
            </p>

            <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-tight mb-6 max-w-3xl">
              Deconstruction &amp;<br />
              <span className="text-springs">Material Recovery</span>
            </h1>

            <p className="text-lg text-white/65 max-w-2xl leading-relaxed mb-10">
              SPRINGS is Kernovate's mattress deconstruction and material recovery operation — the revenue engine that funds BEDS emergency deliveries and WORKS job training.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-pickup-hero"
                  className="inline-flex items-center gap-3 bg-springs hover:bg-springs/85 text-white font-black py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  <Truck className="w-5 h-5" />
                  Schedule a Pickup — $40
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/services/commercial">
                <button
                  data-testid="button-commercial-recycling"
                  className="inline-flex items-center gap-3 border border-white/20 hover:border-white/40 text-white font-bold py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  Commercial Volume Pickup
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
            <p className="text-sm text-white/35 font-mono mt-3">
              Or call (309) 846-1070 for drop-off scheduling.
            </p>
          </motion.div>
        </div>
      </div>

      <ImpactTicker variant="recycling" />

      {/* ── THREE SERVICE PATHS ───────────────────────────────────────────── */}
      <section className="bg-surface-base border-b border-white/06 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-6">How to Work With SPRINGS — Choose Your Path</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/08">

            {/* Path 1: Drop-Off */}
            <div className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5">
              <div>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Path 1</p>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">Drop-Off</h3>
                <p className="text-sm font-mono text-white/35 uppercase tracking-widest">$15/piece · No Appointment</p>
              </div>
              <div className="h-px bg-white/08" />
              <p className="text-base text-white/60 leading-relaxed flex-1">
                Bring your mattress or box spring directly to our Bloomington facility. $15 per piece, no appointment required during business hours.
              </p>
              <div className="space-y-1 text-sm text-white/35 font-mono">
                <p>107 Caroline St, Bloomington IL</p>
                <p>Mon–Sat · 9AM–6PM</p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=107+Caroline+St,+Bloomington,+IL+61701"
                target="_blank"
                rel="noopener noreferrer"
              >
                <button className="w-full border border-white/12 hover:border-white/35 text-white/60 hover:text-white font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
                  Get Directions
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </a>
            </div>

            {/* Path 2: Residential Pickup — highlighted as primary */}
            <div className="bg-surface-card border border-springs/30 p-7 flex flex-col gap-5 relative">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-springs" />
              <div>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Path 2</p>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">Residential Pickup</h3>
                <p className="text-sm font-mono text-springs uppercase tracking-widest">$40 Per Unit</p>
              </div>
              <div className="h-px bg-white/08" />
              <p className="text-base text-white/60 leading-relaxed flex-1">
                Can't transport it yourself? Schedule a pickup and we'll come to you. McLean County homes, apartments, and storage units.
              </p>
              <div className="space-y-1 text-sm text-white/35 font-mono">
                <p>McLean County service area</p>
                <p>Same-week scheduling available</p>
              </div>
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-path"
                  className="w-full bg-springs hover:bg-springs/85 text-white font-black py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2"
                >
                  <Truck className="w-4 h-4" />
                  Schedule Pickup
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>

            {/* Path 3: Commercial */}
            <div className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5">
              <div>
                <p className="text-xs font-mono text-white/25 uppercase tracking-widest mb-2">Path 3</p>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-1">Commercial Contract</h3>
                <p className="text-sm font-mono text-springs uppercase tracking-widest">Volume Pricing</p>
              </div>
              <div className="h-px bg-white/08" />
              <p className="text-base text-white/60 leading-relaxed flex-1">
                Hotels, universities, property managers, municipalities. Bulk pickup with diversion certificates and ESG documentation for compliance reporting.
              </p>
              <div className="space-y-1 text-sm text-white/35 font-mono">
                <p>10+ units · same-week scheduling</p>
                <p>Diversion certificates included</p>
              </div>
              <Link href="/services/commercial">
                <button className="w-full border border-white/12 hover:border-white/35 text-white/60 hover:text-white font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
                  Commercial Services
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ── WHY MATTRESSES MATTER ─────────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-[#030d16] border-b border-white/06 relative overflow-hidden">
        <div className="absolute inset-0 grid-texture pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="flex items-start gap-4 mb-12">
            <AlertTriangle className="w-5 h-5 text-springs flex-shrink-0 mt-1" />
            <div>
              <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-2">Environmental Context</p>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight">
                Why Mattresses Matter
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/08">
            {whyStats.map((s, i) => (
              <motion.div
                key={s.unit}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-surface-card border border-white/06 p-7 flex flex-col gap-4"
                data-testid={`stat-why-${i}`}
              >
                <div>
                  <p className="text-4xl font-black text-gold-pale font-mono leading-none mb-2">{s.val}</p>
                  <p className="text-sm font-bold text-white/70 uppercase tracking-wide leading-tight">{s.unit}</p>
                </div>
                <div className="h-px bg-white/08" />
                <p className="text-base text-white/45 leading-relaxed">{s.note}</p>
              </motion.div>
            ))}
          </div>

          <p className="text-base text-white/50 mt-8 max-w-3xl leading-relaxed">
            Mattress recycling is not widely understood — most people assume their old mattress goes straight to landfill. In McLean County, Kernovate changes that. Every unit we process is documented, deconstructed, and recovered.
          </p>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-surface-base border-b border-white/06">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
            How It Works
          </h2>
          <p className="text-base text-white/50 mb-14 max-w-2xl leading-relaxed">
            From your front door to recovered materials — a six-stage deconstruction and redistribution pipeline.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/08">
            {howItWorks.map((stage, i) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="bg-surface-card border border-white/06 hover:border-white/14 p-7 flex flex-col gap-5 transition-all"
                data-testid={`how-step-${i}`}
              >
                <div className="flex items-end justify-between">
                  <span className="text-4xl font-black text-white/10 font-mono leading-none">{stage.step}</span>
                  <stage.icon className="w-4 h-4 text-white/30" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white uppercase tracking-wide mb-3">{stage.label}</h3>
                  <p className="text-base text-white/55 leading-relaxed">{stage.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* continuum linkage */}
          <div className="mt-10 border border-white/08 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-base text-white/50 leading-relaxed">
              Revenue from Step 5 funds the BEDS program in Step 6. The WORKS program employs the people doing Steps 3 and 4.
            </p>
            <Link href="/">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-white/50 hover:text-white transition-colors uppercase tracking-wide whitespace-nowrap">
                See the full continuum
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── WHO WE ACCEPT + CTA PANEL ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-start">

          {/* left: why it matters prose */}
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-8">
              The SPRINGS Difference
            </h2>

            <div className="space-y-5 text-base text-white/65 leading-relaxed mb-10">
              <p>
                At Kernovate, we see things differently. Up to <strong className="text-white font-semibold">90% of a mattress</strong> can be recycled. Steel springs, foam, wood, and fiber components are all reclaimed and given new life through our deconstruction process.
              </p>
              <p>
                Recovered materials are sold to regional processors — and that revenue funds the full Kernovate continuum. <strong className="text-white font-semibold">BEDS Emergency Logistics</strong> delivers sanitized mattresses to households in crisis, and <strong className="text-white font-semibold">WORKS Workforce Pathways</strong> employs the people doing the work.
              </p>
              <p>
                Every mattress you recycle with us directly funds beds for families who need them and jobs for individuals rebuilding their lives.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/06">
              {[
                "Diverts Landfill Waste",
                "Recovers Valuable Materials",
                "Supports Local Families",
                "Funds WORKS Job Training",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 bg-surface-base border border-white/06 p-5">
                  <Recycle className="w-4 h-4 text-white/35 flex-shrink-0" />
                  <span className="text-sm font-semibold text-white/70 uppercase tracking-wide">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* right: who we accept + CTA */}
          <div className="border border-white/10 overflow-hidden">
            <div className="bg-white/03 border-b border-white/08 px-6 py-4 flex items-center justify-between">
              <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase">Who We Accept</p>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                <span className="text-xs font-mono text-springs tracking-widest uppercase">Operational</span>
              </div>
            </div>

            <div className="divide-y divide-white/06">
              {participants.map((p) => (
                <div key={p.title} className="flex gap-5 p-6 bg-surface-base">
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center flex-shrink-0">
                    <p.icon className="w-4 h-4 text-white/40" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white mb-1.5">{p.title}</h4>
                    <p className="text-base text-white/55 leading-relaxed">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-surface-card border-t border-white/08">
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-pickup"
                  className="w-full bg-springs hover:bg-springs/85 text-white font-black py-4 transition-all flex items-center justify-center gap-3 text-base tracking-wide uppercase mb-3"
                >
                  <Truck className="w-5 h-5" />
                  Schedule Pickup — $40
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/services/commercial">
                <button className="w-full border border-white/12 hover:border-white/30 text-white/55 hover:text-white font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
                  Commercial Volume Pickup
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ── MATERIAL BREAKDOWN ────────────────────────────────────────────── */}
      <div className="border-t border-white/06 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
            Material Breakdown
          </h2>
          <p className="text-base text-white/50 mb-12 leading-relaxed">
            Interactive deconstruction specification — what's inside every mattress we recover.
          </p>
          <MattressLayersExplorer />
        </div>
      </div>

    </div>
  );
}
