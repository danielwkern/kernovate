import { motion } from "framer-motion";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, Building2, GraduationCap, Warehouse, ShoppingBag,
  Landmark, Truck, FileText, BarChart3, CheckCircle2, Phone, Mail,
  Award,
} from "lucide-react";

const SPRINGS_GREEN = "#5a9e52";

interface CertRecord {
  id: number;
  certNumber: string;
  clientName: string;
  clientType: string;
  clientLocation: string;
  mattressesRecycled: number;
  poundsDiverted: number;
  issueDate: string;
  pdfUrl: string | null;
}

const clientTypes = [
  {
    icon: Building2,
    label: "Hotels & Resorts",
    desc: "Periodic mattress replacement cycles generate large volumes — typically every 3–5 years. We coordinate bulk pickup around your replacement timeline with zero disruption to operations.",
  },
  {
    icon: GraduationCap,
    label: "Universities & Colleges",
    desc: "Annual dorm turnover creates predictable seasonal volume. We schedule end-of-year fleet pickups to clear residence halls before renovation or summer reuse programs.",
  },
  {
    icon: Warehouse,
    label: "Property Managers",
    desc: "Unit turnover and renovation projects generate irregular volumes. We offer on-call scheduling and same-week response for property managers across McLean County.",
  },
  {
    icon: ShoppingBag,
    label: "Furniture Retailers",
    desc: "Support old-for-new swap programs and delivery returns with compliant, documented disposal. We integrate directly with delivery logistics to remove at point of installation.",
  },
  {
    icon: Landmark,
    label: "Municipalities & Government",
    desc: "Public housing, institutional facilities, and government programs benefit from our diversion documentation and compliance reporting for environmental mandates.",
  },
  {
    icon: Truck,
    label: "Waste Companies",
    desc: "We accept bulky mattress waste from waste management partners. Keep your facility focused on primary streams while we handle certified mattress deconstruction.",
  },
];

const workflow = [
  {
    step: "01",
    label: "Request a Quote",
    desc: "Submit your volume estimate, location, and preferred timeline. We respond within one business day with scheduling options and pricing.",
  },
  {
    step: "02",
    label: "Schedule Bulk Pickup",
    desc: "Fleet dispatch is coordinated with your property management team. We accommodate renovation timelines, dorm turnover windows, and facility calendars.",
  },
  {
    step: "03",
    label: "Certified Processing",
    desc: "Every unit is weighed, deconstructed, and processed at our McLean County facility. Steel, foam, and fiber are separated and sent to certified recycling processors.",
  },
  {
    step: "04",
    label: "Reporting & Documentation",
    desc: "You receive a weight manifest, material recovery breakdown, and diversion certificate for ESG reporting, compliance documentation, and sustainability goals.",
  },
];

const deliverables = [
  { icon: FileText, label: "Weight Manifest", desc: "Certified weight documentation for every pickup — suitable for landfill avoidance reporting and facility records." },
  { icon: CheckCircle2, label: "Diversion Certificate", desc: "Official documentation that materials were recycled rather than landfilled, meeting municipal and corporate sustainability requirements." },
  { icon: BarChart3, label: "Material Recovery Breakdown", desc: "Percentage recovery by stream — steel, foam, fiber — for ESG reporting, carbon accounting, and internal sustainability tracking." },
  { icon: FileText, label: "Annual Impact Report", desc: "Aggregate annual summary of total units processed, weight diverted, and materials recovered. Useful for grant applications and sustainability disclosures." },
];

const faqs = [
  {
    q: "What is the minimum quantity for commercial service?",
    a: "We handle pickups of all sizes — from a single unit to full property-wide replacements. Volume pricing is available for orders of 10 or more units. Contact us to discuss your specific needs.",
  },
  {
    q: "Do you provide documentation for environmental compliance?",
    a: "Yes. All commercial accounts receive weight tickets, diversion certificates, and material recovery breakdowns for sustainability reporting, ESG disclosures, and compliance documentation.",
  },
  {
    q: "Can you coordinate with our renovation or turnover timeline?",
    a: "Yes. We work with property managers and building teams to schedule pickups around tenant turnover, renovation windows, and existing facility calendars. We aim to be operationally invisible.",
  },
  {
    q: "What regions do you serve?",
    a: "Our primary service area is McLean County, Illinois. We also serve surrounding Central Illinois regions. Contact us to confirm availability for your location.",
  },
  {
    q: "What happens to the mattresses after pickup?",
    a: "Every unit is deconstructed at our facility. Steel, foam, and fiber are separated and sent to certified processors. Up to 90% of materials are recovered. Mattresses that pass inspection may be sanitized and redistributed through our BEDS emergency delivery program.",
  },
];

function CertifiedPartnersSection() {
  const { data: certs = [], isLoading } = useQuery<CertRecord[]>({
    queryKey: ["/api/certificates"],
  });

  const totalMattresses = certs.reduce((s, c) => s + (c.mattressesRecycled || 0), 0);
  const totalLbs = certs.reduce((s, c) => s + (c.poundsDiverted || 0), 0);
  const totalClients = certs.length;

  if (isLoading) return null;
  if (certs.length === 0) return null;

  return (
    <section>
      {/* header */}
      <div className="flex items-start justify-between mb-10">
        <div>
          <p className="text-[13px] font-mono uppercase tracking-widest mb-2" style={{ color: SPRINGS_GREEN }}>
            Certified Partners
          </p>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">
            Who We've Recycled For
          </h2>
          <p className="text-base text-white/50 mt-2 max-w-xl">
            Organizations across Central Illinois that have recycled with Kernovate SPRINGS and received official diversion certificates.
          </p>
        </div>
        <Award className="w-8 h-8 flex-shrink-0 mt-1" style={{ color: SPRINGS_GREEN }} />
      </div>

      {/* totals row */}
      <div className="grid grid-cols-3 gap-px border border-white/08 mb-8 overflow-hidden">
        {[
          { label: "Certified Clients", value: totalClients.toLocaleString() },
          { label: "Mattresses Recycled", value: totalMattresses.toLocaleString() },
          { label: "Lbs Diverted", value: totalLbs.toLocaleString() },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white/03 px-6 py-5">
            <p className="text-2xl font-black text-white" style={{ color: SPRINGS_GREEN }}>{value}</p>
            <p className="text-[11px] font-mono text-white/40 uppercase tracking-widest mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* client cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px border border-white/08 overflow-hidden">
        {certs.map((cert) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="bg-white/02 p-6 flex flex-col gap-3"
            data-testid={`cert-partner-${cert.id}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-base font-bold text-white leading-tight">{cert.clientName}</p>
                <p className="text-xs text-white/40 font-mono mt-0.5">
                  {cert.clientType} · {cert.clientLocation}
                </p>
              </div>
              <span
                className="text-[10px] font-mono px-2 py-1 border flex-shrink-0"
                style={{ color: SPRINGS_GREEN, borderColor: `${SPRINGS_GREEN}40` }}
              >
                #{cert.certNumber}
              </span>
            </div>

            <div className="flex gap-4 pt-1 border-t border-white/06">
              <div>
                <p className="text-lg font-black text-white">{(cert.mattressesRecycled || 0).toLocaleString()}</p>
                <p className="text-[10px] font-mono text-white/35 uppercase tracking-wider">Mattresses</p>
              </div>
              <div>
                <p className="text-lg font-black text-white">{(cert.poundsDiverted || 0).toLocaleString()}</p>
                <p className="text-[10px] font-mono text-white/35 uppercase tracking-wider">Lbs Diverted</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-white/50">{cert.issueDate || "—"}</p>
                <p className="text-[10px] font-mono text-white/30 uppercase tracking-wider">Cert Date</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export default function ServicesCommercial() {
  return (
    <div className="min-h-screen bg-surface-base pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative bg-surface-card border-b border-white/08 py-16 md:py-28 overflow-hidden">
        <div className="absolute inset-0 grid-texture pointer-events-none" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-springs/05 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-5">
              SPRINGS // Commercial Operations
            </p>

            <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl text-white uppercase tracking-tight leading-tight mb-6 max-w-3xl">
              Commercial<br />
              <span className="text-springs">Volume Pickup</span>
            </h1>

            <p className="text-lg text-white/65 max-w-2xl leading-relaxed mb-10">
              Certified mattress recycling for hotels, universities, property managers, retailers, and municipalities across Central Illinois. Full documentation provided for compliance and ESG reporting.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact">
                <button
                  data-testid="button-commercial-quote"
                  className="inline-flex items-center gap-3 bg-springs hover:bg-springs/85 text-white font-black py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  Request a Quote
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
              <a href="tel:3098461070">
                <button
                  data-testid="button-commercial-phone"
                  className="inline-flex items-center gap-3 border border-white/20 hover:border-white/40 text-white font-bold py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  <Phone className="w-4 h-4" />
                  (309) 846-1070
                </button>
              </a>
            </div>

            {/* quick indicators */}
            <div className="flex flex-wrap gap-6 mt-8">
              {[
                "Diversion certificates provided",
                "McLean County & Central Illinois",
                "Same-week scheduling available",
                "Up to 90% material recovery",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
                  <span className="text-sm text-white/45 font-mono">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-20 md:space-y-28">

        {/* ── CLIENT TYPES ──────────────────────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
            Who We Serve
          </h2>
          <p className="text-base text-white/50 mb-12 max-w-2xl leading-relaxed">
            We handle volume across every sector that generates mattress waste — from single-property landlords to large institutional accounts.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/08">
            {clientTypes.map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="bg-surface-base border border-white/06 hover:border-white/15 p-7 flex flex-col gap-5 transition-all"
                data-testid={`card-client-${i}`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 border border-white/10 flex items-center justify-center flex-shrink-0">
                    <c.icon className="w-4 h-4 text-white/40" />
                  </div>
                  <h3 className="text-base font-black text-white uppercase tracking-wide mt-2">{c.label}</h3>
                </div>
                <p className="text-base text-white/55 leading-relaxed">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── HOW COMMERCIAL PICKUP WORKS ───────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
            How It Works
          </h2>
          <p className="text-base text-white/50 mb-12 max-w-2xl leading-relaxed">
            A four-step process from quote to documentation — designed to integrate with your operations, not disrupt them.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/08">
            {workflow.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
                data-testid={`card-workflow-${i}`}
              >
                <span className="text-5xl font-black text-white/10 font-mono leading-none">{step.step}</span>
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight mb-3">{step.label}</h3>
                  <p className="text-base text-white/55 leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── DOCUMENTATION DELIVERABLES ────────────────────────────────────── */}
        <section>
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-6">
                Documentation Provided
              </h2>
              <p className="text-base text-white/60 leading-relaxed mb-8">
                Every commercial account receives certified documentation for environmental compliance, sustainability reporting, and ESG disclosure requirements.
              </p>
              <p className="text-base text-white/60 leading-relaxed mb-10">
                We understand that diversion documentation matters to municipalities, corporate sustainability teams, and grant reviewers. Our paperwork is designed to meet those requirements.
              </p>
              <Link href="/contact">
                <button
                  data-testid="button-documentation-cta"
                  className="inline-flex items-center gap-3 bg-springs hover:bg-springs/85 text-white font-black py-4 px-8 transition-all text-base tracking-wide uppercase"
                >
                  Request Commercial Service
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>

            <div className="divide-y divide-white/08 border border-white/10">
              {deliverables.map((d, i) => (
                <motion.div
                  key={d.label}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07 }}
                  className="p-6 bg-surface-base flex items-start gap-5"
                  data-testid={`deliverable-${i}`}
                >
                  <d.icon className="w-5 h-5 text-white/30 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-base font-bold text-white mb-1.5">{d.label}</h4>
                    <p className="text-base text-white/50 leading-relaxed">{d.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SERVICE REGION ────────────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/03 border-b border-white/08 px-6 py-4">
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Service Coverage</p>
          </div>
          <div className="p-8 md:p-12 bg-surface-base">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-5">
                  Serving Central Illinois
                </h3>
                <p className="text-base text-white/60 leading-relaxed mb-6">
                  Our primary service area covers McLean County including Bloomington and Normal. We also serve surrounding Central Illinois communities — contact us to confirm availability for your location.
                </p>
                <div className="space-y-3">
                  {[
                    "McLean County (primary service area)",
                    "Bloomington–Normal Metro",
                    "Surrounding Central Illinois counties",
                    "Institutional / multi-site accounts by arrangement",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-white/30 flex-shrink-0" />
                      <span className="text-base text-white/60">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border border-white/08 p-8 bg-surface-card">
                <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest mb-4">Contact for Volume Accounts</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-white/35 flex-shrink-0" />
                    <a href="tel:3098461070" className="text-lg font-bold text-white hover:text-white/80 transition-colors">
                      (309) 846-1070
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-white/35 flex-shrink-0" />
                    <a href="mailto:info@kernovate.com" className="text-base text-white/60 hover:text-white transition-colors font-mono">
                      info@kernovate.com
                    </a>
                  </div>
                </div>
                <div className="h-px bg-white/08 my-6" />
                <Link href="/contact">
                  <button className="w-full bg-springs hover:bg-springs/85 text-white font-black py-4 transition-all text-sm tracking-wide uppercase flex items-center justify-center gap-2">
                    Submit Volume Request
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-12">
            Common Questions
          </h2>

          <div className="max-w-4xl space-y-px">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="border border-white/08 bg-surface-card p-7"
                data-testid={`faq-${i}`}
              >
                <h4 className="text-base font-bold text-white mb-3">{faq.q}</h4>
                <p className="text-base text-white/55 leading-relaxed">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── CERTIFIED PARTNERS ────────────────────────────────────────────── */}
        <CertifiedPartnersSection />

        {/* ── BOTTOM CTA ────────────────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/03 border-b border-white/08 px-6 py-4">
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Get Started</p>
          </div>
          <div className="p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-3">
                Ready to Schedule Volume Pickup?
              </h3>
              <p className="text-base text-white/55 max-w-lg leading-relaxed">
                Call us directly, or submit a volume request and we'll respond within one business day.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <a href="tel:3098461070">
                <button className="inline-flex items-center gap-3 border border-white/20 hover:border-white/40 text-white font-bold py-4 px-7 transition-all text-base tracking-wide uppercase">
                  <Phone className="w-4 h-4" />
                  Call Now
                </button>
              </a>
              <Link href="/contact">
                <button
                  data-testid="button-volume-request"
                  className="inline-flex items-center gap-3 bg-springs hover:bg-springs/85 text-white font-black py-4 px-7 transition-all text-base tracking-wide uppercase"
                >
                  Submit Request
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
