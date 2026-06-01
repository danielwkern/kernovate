import { MattressLayersExplorer } from "@/components/MattressLayersExplorer";
import { ImpactTicker } from "@/components/ImpactTicker";
import { CheckCircle2, Truck, Users, Building2, Warehouse, ArrowRight, AlertTriangle, Recycle, Package, Layers, FlaskConical, BedDouble, Award, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { RecyclingCertificate } from "@shared/schema";

const recyclingServiceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Mattress Recycling — Central Illinois",
  "description": "Kernovate deconstructs mattresses and box springs by hand, recovering steel, foam, fiber, and wood for certified recycling streams. Serving Bloomington-Normal, McLean County, and Central Illinois.",
  "provider": {
    "@type": "LocalBusiness",
    "name": "Kernovate Inc.",
    "telephone": "+1-309-846-1070",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "107 Caroline St",
      "addressLocality": "Bloomington",
      "addressRegion": "IL",
      "postalCode": "61701",
      "addressCountry": "US"
    }
  },
  "areaServed": [
    {"@type": "State", "name": "Illinois"},
    {"@type": "City", "name": "Bloomington"},
    {"@type": "City", "name": "Normal"},
    {"@type": "AdministrativeArea", "name": "McLean County"}
  ],
  "serviceType": "Mattress Recycling",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Free residential drop-off. $40 flat-rate in-home pickup."
  }
};

const GREEN       = "#5a9e52";
const FOREST      = "#161d16";
const FOREST_HERO = "#192219";
const FOREST_CARD = "#1b241b";
const FOREST_DARK = "#0d1a0d";
const HEADING     = "#e8ede8";
const BODY        = "#8fa88f";
const MUTED       = "#6a7a6a";

const STAT_BG     = "rgba(90,158,82,0.07)";
const STAT_BORDER = "rgba(90,158,82,0.15)";

const whyStats = [
  { val: "80–120", unit: "years to decompose in landfill", note: "Mattresses contain mixed materials — steel, foam, fiber — that resist breakdown and create long-term landfill hazards." },
  { val: "20M+",  unit: "discarded annually in the US",    note: "20 million mattresses enter the US waste stream every year. Most end up in landfills despite being largely recyclable." },
  { val: "90%",   unit: "of materials are recoverable",    note: "Steel springs, foam, fiber, and cotton can all be processed into recovered commodity streams with real market value." },
  { val: "~70 lbs", unit: "average mattress weight",       note: "Bulky size and weight means mattresses consume disproportionate landfill volume — and create illegal dumping incentives." },
];

const howItWorks = [
  { step: "01", icon: Truck,        label: "Pickup or Drop-Off",    desc: "Schedule a residential pickup ($40/unit) or drop off at our Bloomington facility ($15/piece). We also coordinate bulk commercial pickups for hotels, universities, and property managers." },
  { step: "02", icon: CheckCircle2, label: "Intake & Inspection",   desc: "Each unit is weighed, logged, and inspected upon arrival. Units that meet our condition standards are flagged for BEDS program redistribution. All others proceed to deconstruction." },
  { step: "03", icon: Layers,       label: "Deconstruction",        desc: "Skilled workers disassemble each unit by hand — removing the border wire, cutting the fabric, and pulling the innerspring from the foam and fiber layers." },
  { step: "04", icon: Package,      label: "Material Separation",   desc: "Steel springs are baled for scrap processors. Foam is separated by grade. Fiber, cotton, and wood are bundled for separate recovery streams." },
  { step: "05", icon: FlaskConical, label: "Recycling Streams",     desc: "Each material stream is sent to certified regional processors — steel to scrap yards, foam to foam recyclers, fiber to industrial buyers. Revenue from these sales funds BEDS and WORKS." },
  { step: "06", icon: BedDouble,    label: "BEDS Redistribution",   desc: "Inspected mattresses that meet our quality standard are sanitized and redistributed through the BEDS emergency delivery program — closing the loop from waste to housing stability." },
];

const participants = [
  { icon: Users,     title: "Individuals & Residents",          body: "Drop off your old mattress at our facility for $15/piece, or schedule a residential pickup for $40. We collect from McLean County homes, apartments, and storage units." },
  { icon: Building2, title: "Property Managers",                body: "We offer bulk pickup services for apartment complexes and multi-unit properties. Coordinate unit turnover cleanouts with our commercial team." },
  { icon: Warehouse, title: "Hotels, Retailers & Organizations", body: "Large-volume commercial accounts receive documentation for compliance reporting. We integrate with your operations to minimize disruption." },
];

function CertifiedPartners() {
  const { data: allCerts = [] } = useQuery<RecyclingCertificate[]>({
    queryKey: ["/api/certificates"],
  });

  const certs = allCerts.filter(c => c.pdfUrl);

  if (certs.length === 0) return null;

  const totalMattresses = certs.reduce((s, c) => s + c.mattressesRecycled, 0);
  const totalLbs        = certs.reduce((s, c) => s + c.poundsDiverted, 0);

  return (
    <section className="py-16 md:py-24 border-y" style={{ backgroundColor: FOREST_DARK, borderColor: "rgba(90,158,82,0.08)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12">
          <div>
            <p className="text-[13px] font-mono tracking-widest uppercase mb-3" style={{ color: MUTED }}>
              Verified Diversion · Recycling Certificates
            </p>
            <h2 className="text-3xl font-black uppercase tracking-tight" style={{ color: HEADING }}>
              Certified Partners
            </h2>
          </div>
          <div className="flex gap-8">
            {[
              { val: certs.length.toString(),            label: "Clients Certified" },
              { val: totalMattresses.toLocaleString(),   label: "Mattresses Diverted" },
              { val: `${(totalLbs / 1000).toFixed(1)}k`, label: "Lbs Recovered" },
            ].map(stat => (
              <div key={stat.label} className="text-right">
                <p className="text-3xl font-black font-mono leading-none" style={{ color: GREEN }}>{stat.val}</p>
                <p className="text-xs font-mono uppercase tracking-widest mt-1" style={{ color: MUTED }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px" style={{ backgroundColor: STAT_BORDER }}>
          {certs.map((cert, i) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="p-7 flex flex-col gap-5"
              style={{ background: STAT_BG, border: `1px solid ${STAT_BORDER}` }}
              data-testid={`card-cert-${cert.id}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold mb-1" style={{ color: HEADING }}>{cert.clientName}</h3>
                  <p className="text-sm font-mono" style={{ color: MUTED }}>
                    {cert.clientType} · {cert.clientLocation}
                  </p>
                </div>
                <Award className="w-4 h-4 flex-shrink-0 mt-1" style={{ color: GREEN }} />
              </div>

              <div className="h-px" style={{ backgroundColor: "rgba(90,158,82,0.10)" }} />

              <div className="flex gap-6 text-sm">
                <div>
                  <p className="text-xl font-black font-mono" style={{ color: GREEN }}>
                    {cert.mattressesRecycled.toLocaleString()}
                  </p>
                  <p className="text-xs font-mono uppercase tracking-wide" style={{ color: MUTED }}>Mattresses</p>
                </div>
                <div>
                  <p className="text-xl font-black font-mono" style={{ color: GREEN }}>
                    {cert.poundsDiverted.toLocaleString()}
                  </p>
                  <p className="text-xs font-mono uppercase tracking-wide" style={{ color: MUTED }}>Lbs Diverted</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-mono px-2 py-1" style={{ background: "rgba(90,158,82,0.08)", border: "1px solid rgba(90,158,82,0.18)", color: GREEN }}>
                  Cert #{cert.certNumber} · {cert.issueDate}
                </span>
                {cert.pdfUrl && (
                  <a
                    href={cert.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-70 transition-opacity"
                    style={{ color: GREEN }}
                    data-testid={`link-cert-view-${cert.id}`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    View Certificate
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default function Recycling() {
  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: FOREST }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(recyclingServiceSchema) }}
      />

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div
        className="relative border-b py-16 md:py-28 overflow-hidden"
        style={{ backgroundColor: FOREST_HERO, borderColor: "rgba(90,158,82,0.12)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(${GREEN} 1px, transparent 1px), linear-gradient(90deg, ${GREEN} 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-[13px] font-mono tracking-widest uppercase mb-5" style={{ color: MUTED }}>
              SPRINGS // Landfill Diversion
            </p>

            <h1
              className="font-display font-black text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight leading-tight mb-6 max-w-3xl"
              style={{ color: HEADING }}
            >
              Deconstruction &amp;<br />
              <span style={{ color: GREEN }}>Material Recovery</span>
            </h1>

            <p className="text-lg max-w-2xl leading-relaxed mb-10" style={{ color: BODY }}>
              SPRINGS is Kernovate's mattress deconstruction and material recovery operation — the revenue engine that funds BEDS emergency deliveries and WORKS job training.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-pickup-hero"
                  className="inline-flex items-center gap-3 font-black py-4 px-8 transition-all text-base tracking-wide uppercase hover:opacity-90"
                  style={{ backgroundColor: GREEN, color: "#0d1f0c" }}
                >
                  <Truck className="w-5 h-5" />
                  Schedule a Pickup — $40
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/services/commercial">
                <button
                  data-testid="button-commercial-recycling"
                  className="inline-flex items-center gap-3 font-bold py-4 px-8 transition-all text-base tracking-wide uppercase hover:opacity-80"
                  style={{ border: "1px solid rgba(255,255,255,0.15)", color: HEADING, background: "transparent" }}
                >
                  Commercial Volume Pickup
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
            <p className="text-sm font-mono mt-3" style={{ color: MUTED }}>
              Or call (309) 846-1070 for drop-off scheduling.
            </p>
          </motion.div>
        </div>
      </div>

      <ImpactTicker variant="recycling" />

      {/* ── THREE SERVICE PATHS ───────────────────────────────────────────── */}
      <section className="border-b py-12" style={{ backgroundColor: FOREST, borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-[13px] font-mono tracking-widest uppercase mb-6" style={{ color: MUTED }}>
            How to Work With SPRINGS — Choose Your Path
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px" style={{ backgroundColor: STAT_BORDER }}>

            {/* Path 1: Drop-Off */}
            <div className="p-7 flex flex-col gap-5" style={{ backgroundColor: FOREST_CARD, border: `1px solid ${STAT_BORDER}` }}>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.18)" }}>Path 1</p>
                <h3 className="text-xl font-black uppercase tracking-tight mb-1" style={{ color: HEADING }}>Drop-Off</h3>
                <p className="text-sm font-mono uppercase tracking-widest" style={{ color: MUTED }}>$15/piece · No Appointment</p>
              </div>
              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
              <p className="text-base leading-relaxed flex-1" style={{ color: BODY }}>
                Bring your mattress or box spring directly to our Bloomington facility. $15 per piece, no appointment required during business hours.
              </p>
              <div className="space-y-1 text-sm font-mono" style={{ color: MUTED }}>
                <p>107 Caroline St, Bloomington IL</p>
                <p>Mon–Sat · 9AM–6PM</p>
              </div>
              <a href="https://www.google.com/maps/search/?api=1&query=107+Caroline+St,+Bloomington,+IL+61701" target="_blank" rel="noopener noreferrer">
                <button
                  className="w-full font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-80"
                  style={{ border: "1px solid rgba(90,158,82,0.25)", color: BODY, background: "transparent" }}
                >
                  Get Directions
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </a>
            </div>

            {/* Path 2: Residential Pickup — primary */}
            <div className="p-7 flex flex-col gap-5 relative" style={{ backgroundColor: FOREST_CARD, border: `1px solid ${STAT_BORDER}` }}>
              <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: GREEN }} />
              <div>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.18)" }}>Path 2</p>
                <h3 className="text-xl font-black uppercase tracking-tight mb-1" style={{ color: HEADING }}>Residential Pickup</h3>
                <p className="text-sm font-mono uppercase tracking-widest" style={{ color: GREEN }}>$40 Per Unit</p>
              </div>
              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
              <p className="text-base leading-relaxed flex-1" style={{ color: BODY }}>
                Can't transport it yourself? Schedule a pickup and we'll come to you. McLean County homes, apartments, and storage units.
              </p>
              <div className="space-y-1 text-sm font-mono" style={{ color: MUTED }}>
                <p>McLean County service area</p>
                <p>Same-week scheduling available</p>
              </div>
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-path"
                  className="w-full font-black py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-90"
                  style={{ backgroundColor: GREEN, color: "#0d1f0c" }}
                >
                  <Truck className="w-4 h-4" />
                  Schedule Pickup
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>

            {/* Path 3: Commercial */}
            <div className="p-7 flex flex-col gap-5" style={{ backgroundColor: FOREST_CARD, border: `1px solid ${STAT_BORDER}` }}>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.18)" }}>Path 3</p>
                <h3 className="text-xl font-black uppercase tracking-tight mb-1" style={{ color: HEADING }}>Commercial Contract</h3>
                <p className="text-sm font-mono uppercase tracking-widest" style={{ color: GREEN }}>Volume Pricing</p>
              </div>
              <div className="h-px" style={{ backgroundColor: "rgba(255,255,255,0.06)" }} />
              <p className="text-base leading-relaxed flex-1" style={{ color: BODY }}>
                Hotels, universities, property managers, municipalities. Bulk pickup with diversion certificates and ESG documentation for compliance reporting.
              </p>
              <div className="space-y-1 text-sm font-mono" style={{ color: MUTED }}>
                <p>10+ units · same-week scheduling</p>
                <p>Diversion certificates included</p>
              </div>
              <Link href="/services/commercial">
                <button
                  className="w-full font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-80"
                  style={{ border: "1px solid rgba(90,158,82,0.25)", color: BODY, background: "transparent" }}
                >
                  Commercial Services
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* ── WHY MATTRESSES MATTER ─────────────────────────────────────────── */}
      <section className="py-16 md:py-24 border-b relative overflow-hidden" style={{ backgroundColor: FOREST_DARK, borderColor: "rgba(90,158,82,0.08)" }}>
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(${GREEN} 1px, transparent 1px), linear-gradient(90deg, ${GREEN} 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          <div className="flex items-start gap-4 mb-12">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-1" style={{ color: GREEN }} />
            <div>
              <p className="text-[13px] font-mono tracking-widest uppercase mb-2" style={{ color: MUTED }}>Environmental Context</p>
              <h2 className="text-3xl font-black uppercase tracking-tight" style={{ color: HEADING }}>
                Why Mattresses Matter
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px" style={{ backgroundColor: STAT_BORDER }}>
            {whyStats.map((s, i) => (
              <motion.div
                key={s.unit}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-7 flex flex-col gap-4"
                style={{ background: STAT_BG, border: `1px solid ${STAT_BORDER}` }}
                data-testid={`stat-why-${i}`}
              >
                <div>
                  <p className="text-4xl font-black font-mono leading-none mb-2" style={{ color: GREEN }}>{s.val}</p>
                  <p className="text-sm font-bold uppercase tracking-wide leading-tight" style={{ color: HEADING }}>{s.unit}</p>
                </div>
                <div className="h-px" style={{ backgroundColor: "rgba(90,158,82,0.12)" }} />
                <p className="text-base leading-relaxed" style={{ color: BODY }}>{s.note}</p>
              </motion.div>
            ))}
          </div>

          <p className="text-base mt-8 max-w-3xl leading-relaxed" style={{ color: BODY }}>
            Mattress recycling is not widely understood — most people assume their old mattress goes straight to landfill. In McLean County, Kernovate changes that. Every unit we process is documented, deconstructed, and recovered.
          </p>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
      <section className="py-16 md:py-24 border-b" style={{ backgroundColor: FOREST, borderColor: "rgba(90,158,82,0.08)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <h2 className="text-3xl font-black uppercase tracking-tight mb-3" style={{ color: HEADING }}>
            How It Works
          </h2>
          <p className="text-base mb-14 max-w-2xl leading-relaxed" style={{ color: BODY }}>
            From your front door to recovered materials — a six-stage deconstruction and redistribution pipeline.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px" style={{ backgroundColor: STAT_BORDER }}>
            {howItWorks.map((stage, i) => (
              <motion.div
                key={stage.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="p-7 flex flex-col gap-5 transition-all"
                style={{ background: STAT_BG, border: `1px solid ${STAT_BORDER}` }}
                data-testid={`how-step-${i}`}
              >
                <div className="flex items-end justify-between">
                  <span className="text-4xl font-black font-mono leading-none" style={{ color: "rgba(90,158,82,0.20)" }}>{stage.step}</span>
                  <stage.icon className="w-4 h-4" style={{ color: MUTED }} />
                </div>
                <div>
                  <h3 className="text-base font-black uppercase tracking-wide mb-3" style={{ color: HEADING }}>{stage.label}</h3>
                  <p className="text-base leading-relaxed" style={{ color: BODY }}>{stage.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" style={{ border: "1px solid rgba(90,158,82,0.14)" }}>
            <p className="text-base leading-relaxed" style={{ color: BODY }}>
              Revenue from Step 5 funds the BEDS program in Step 6. The WORKS program employs the people doing Steps 3 and 4.
            </p>
            <Link href="/">
              <span className="inline-flex items-center gap-2 text-sm font-bold transition-colors uppercase tracking-wide whitespace-nowrap hover:opacity-80" style={{ color: GREEN }}>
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
            <h2 className="text-3xl font-black uppercase tracking-tight mb-8" style={{ color: HEADING }}>
              The SPRINGS Difference
            </h2>

            <div className="space-y-5 text-base leading-relaxed mb-10" style={{ color: BODY }}>
              <p>
                At Kernovate, we see things differently. Up to <strong style={{ color: HEADING, fontWeight: 600 }}>90% of a mattress</strong> can be recycled. Steel springs, foam, wood, and fiber components are all reclaimed and given new life through our deconstruction process.
              </p>
              <p>
                Recovered materials are sold to regional processors — and that revenue funds the full Kernovate continuum. <strong style={{ color: HEADING, fontWeight: 600 }}>BEDS Emergency Logistics</strong> delivers sanitized mattresses to households in crisis, and <strong style={{ color: HEADING, fontWeight: 600 }}>WORKS Workforce Pathways</strong> employs the people doing the work.
              </p>
              <p>
                Every mattress you recycle with us directly funds beds for families who need them and jobs for individuals rebuilding their lives.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px" style={{ backgroundColor: STAT_BORDER }}>
              {[
                "Diverts Landfill Waste",
                "Recovers Valuable Materials",
                "Supports Local Families",
                "Funds WORKS Job Training",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 p-5" style={{ background: STAT_BG, border: `1px solid ${STAT_BORDER}` }}>
                  <Recycle className="w-4 h-4 flex-shrink-0" style={{ color: GREEN }} />
                  <span className="text-sm font-semibold uppercase tracking-wide" style={{ color: HEADING }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* right: who we accept + CTA */}
          <div className="overflow-hidden" style={{ border: "1px solid rgba(90,158,82,0.18)" }}>
            <div
              className="border-b px-6 py-4 flex items-center justify-between"
              style={{ backgroundColor: "rgba(90,158,82,0.06)", borderColor: "rgba(90,158,82,0.14)" }}
            >
              <p className="text-[13px] font-mono tracking-widest uppercase" style={{ color: MUTED }}>Who We Accept</p>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 animate-pulse inline-block" style={{ backgroundColor: GREEN }} />
                <span className="text-xs font-mono tracking-widest uppercase" style={{ color: GREEN }}>Operational</span>
              </div>
            </div>

            <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
              {participants.map((p) => (
                <div key={p.title} className="flex gap-5 p-6" style={{ backgroundColor: FOREST_CARD }}>
                  <div className="w-10 h-10 flex items-center justify-center flex-shrink-0" style={{ border: "1px solid rgba(90,158,82,0.20)" }}>
                    <p.icon className="w-4 h-4" style={{ color: GREEN }} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold mb-1.5" style={{ color: HEADING }}>{p.title}</h4>
                    <p className="text-base leading-relaxed" style={{ color: BODY }}>{p.body}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t" style={{ backgroundColor: FOREST_HERO, borderColor: "rgba(90,158,82,0.12)" }}>
              <Link href="/schedule-pickup">
                <button
                  data-testid="button-schedule-pickup"
                  className="w-full font-black py-4 transition-all flex items-center justify-center gap-3 text-base tracking-wide uppercase mb-3 hover:opacity-90"
                  style={{ backgroundColor: GREEN, color: "#0d1f0c" }}
                >
                  <Truck className="w-5 h-5" />
                  Schedule Pickup — $40
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <Link href="/services/commercial">
                <button
                  className="w-full font-bold py-3.5 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:opacity-80"
                  style={{ border: "1px solid rgba(255,255,255,0.15)", color: HEADING, background: "transparent" }}
                >
                  Commercial Volume Pickup
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ── CERTIFIED PARTNERS ────────────────────────────────────────────── */}
      <CertifiedPartners />

      {/* ── MATERIAL BREAKDOWN ────────────────────────────────────────────── */}
      <div className="py-16 md:py-24" style={{ borderTop: "1px solid rgba(90,158,82,0.08)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black uppercase tracking-tight mb-3" style={{ color: HEADING }}>
            Material Breakdown
          </h2>
          <p className="text-base mb-12 leading-relaxed" style={{ color: BODY }}>
            Interactive deconstruction specification — what's inside every mattress we recover.
          </p>
          <MattressLayersExplorer />
        </div>
      </div>

    </div>
  );
}
