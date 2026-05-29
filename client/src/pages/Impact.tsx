import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, Recycle, BedDouble, HardHat, Truck, Heart, Building2 } from "lucide-react";

/* ── animated counter ──────────────────────────────────────────────────────── */
function CountUp({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 2200,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const [val, setVal] = useState(0);
  const started = useRef(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const begin = performance.now();
          const tick = (now: number) => {
            const t = Math.min((now - begin) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            setVal(parseFloat((eased * to).toFixed(decimals)));
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [to, decimals, duration]);

  const display =
    decimals > 0
      ? val.toFixed(decimals)
      : val.toLocaleString("en-US", { maximumFractionDigits: 0 });

  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/* ── material bar ──────────────────────────────────────────────────────────── */
function MaterialBar({ label, pct, lbs }: { label: string; pct: number; lbs: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-mono text-white/40 uppercase tracking-widest">{label}</span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-white/25">{lbs.toLocaleString()} lbs</span>
          <span className="text-sm font-black text-white">{pct}%</span>
        </div>
      </div>
      <div className="h-1.5 bg-white/06 overflow-hidden">
        <motion.div
          className="h-full bg-springs"
          initial={{ width: 0 }}
          animate={{ width: visible ? `${pct}%` : 0 }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.1 }}
        />
      </div>
    </div>
  );
}

/* ── types ─────────────────────────────────────────────────────────────────── */
interface ImpactStats {
  lifetimeTonnageDiverted: number;
  totalWeightLbs: number;
  totalHouseholdsHelped: number;
  totalItemsProcessed: number;
  bedsDelivered: number;
  totalReferrals: number;
  totalPickups: number;
  totalIntakes: number;
  totalAgencies: number;
}

/* ── page ──────────────────────────────────────────────────────────────────── */
export default function Impact() {
  const { data: stats } = useQuery<ImpactStats>({ queryKey: ["/api/impact-stats"] });

  const totalLbs = stats?.totalWeightLbs ?? 35495;
  const steelLbs  = Math.round(totalLbs * 0.12);
  const foamLbs   = Math.round(totalLbs * 0.28);
  const fiberLbs  = Math.round(totalLbs * 0.25);
  const woodLbs   = Math.round(totalLbs * 0.08);

  const hero = [
    { val: stats?.lifetimeTonnageDiverted ?? 17.75, decimals: 2, suffix: " tons", label: "Landfill Diverted" },
    { val: stats?.totalItemsProcessed ?? 582,       decimals: 0, suffix: "",       label: "Units Processed" },
    { val: stats?.bedsDelivered ?? 60,              decimals: 0, suffix: "",       label: "Beds Delivered" },
    { val: stats?.totalHouseholdsHelped ?? 25,      decimals: 0, suffix: "",       label: "Households Helped" },
    { val: stats?.totalAgencies ?? 24,              decimals: 0, suffix: "",       label: "Partner Agencies" },
    { val: stats?.totalWeightLbs ?? 35495,          decimals: 0, suffix: " lbs",  label: "Weight Recovered" },
  ];

  return (
    <div className="min-h-screen bg-surface-base pb-24">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="relative bg-surface-card border-b border-white/08 py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 grid-texture pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-5">
              Kernovate // System Impact
            </p>
            <h1 className="font-display font-black text-4xl md:text-6xl text-white uppercase tracking-tight mb-5 leading-tight">
              Measuring<br />
              <span className="text-gold-pale">the Mission</span>
            </h1>
            <p className="text-lg text-white/60 max-w-xl leading-relaxed">
              Live operational data from SPRINGS, BEDS, and WORKS — updated continuously as units are processed and deliveries are made.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ── BIG STAT GRID ─────────────────────────────────────────────────── */}
      <section className="border-b border-white/06">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-white/06">
            {hero.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="py-10 px-6 text-center border-b border-white/06 lg:border-b-0"
                data-testid={`impact-stat-${i}`}
              >
                <p className="text-3xl md:text-4xl font-black text-white font-mono leading-none mb-2">
                  <CountUp to={s.val} decimals={s.decimals} suffix={s.suffix} />
                </p>
                <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-20 md:space-y-28">

        {/* ── PROGRAM BREAKDOWN ─────────────────────────────────────────────── */}
        <section>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">Program Breakdown</h2>
          <p className="text-lg text-white/45 mb-12 max-w-2xl leading-relaxed">
            Each program generates and shares operational data. Revenue from SPRINGS funds BEDS and WORKS.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/08">

            {/* SPRINGS */}
            <motion.div
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
            >
              <div className="flex items-center gap-3">
                <Recycle className="w-4 h-4 text-white/40" />
                <div>
                  <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">SPRINGS</p>
                  <p className="text-[10px] font-mono text-white/25 uppercase tracking-widest">Landfill Diversion</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                  <span className="text-xs font-mono text-springs">Operational</span>
                </div>
              </div>

              <div className="h-px bg-white/08" />

              <div className="space-y-4">
                {[
                  { label: "Units Processed",     val: stats?.totalItemsProcessed ?? 582 },
                  { label: "Warehouse Intakes",   val: stats?.totalIntakes ?? 9 },
                  { label: "Tons Diverted",       val: stats?.lifetimeTonnageDiverted ?? 17.75, dec: 2 },
                  { label: "Weight Recovered",    val: stats?.totalWeightLbs ?? 35495 },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between">
                    <span className="text-[13px] font-mono text-white/35 uppercase tracking-wider">{r.label}</span>
                    <span className="text-base font-black text-white font-mono">
                      <CountUp to={r.val} decimals={r.dec ?? 0} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-white/08" />
              <Link href="/recycling">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-white/40 hover:text-white uppercase tracking-wide transition-colors">
                  SPRINGS program <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </motion.div>

            {/* BEDS */}
            <motion.div
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 }}
              className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
            >
              <div className="flex items-center gap-3">
                <BedDouble className="w-4 h-4 text-white/40" />
                <div>
                  <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">BEDS</p>
                  <p className="text-[10px] font-mono text-white/25 uppercase tracking-widest">Emergency Logistics</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-springs animate-pulse inline-block" />
                  <span className="text-xs font-mono text-springs">Active Intake</span>
                </div>
              </div>

              <div className="h-px bg-white/08" />

              <div className="space-y-4">
                {[
                  { label: "Beds Delivered",       val: stats?.bedsDelivered ?? 60 },
                  { label: "Households Helped",    val: stats?.totalHouseholdsHelped ?? 25 },
                  { label: "Active Referrals",     val: stats?.totalReferrals ?? 25 },
                  { label: "Partner Agencies",     val: stats?.totalAgencies ?? 24 },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between">
                    <span className="text-[13px] font-mono text-white/35 uppercase tracking-wider">{r.label}</span>
                    <span className="text-base font-black text-white font-mono">
                      <CountUp to={r.val} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-white/08" />
              <Link href="/beds">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-white/40 hover:text-white uppercase tracking-wide transition-colors">
                  BEDS program <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </motion.div>

            {/* WORKS */}
            <motion.div
              initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.16 }}
              className="bg-surface-card border border-white/06 p-7 flex flex-col gap-5"
            >
              <div className="flex items-center gap-3">
                <HardHat className="w-4 h-4 text-white/40" />
                <div>
                  <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">WORKS</p>
                  <p className="text-[10px] font-mono text-white/25 uppercase tracking-widest">Workforce Pathways</p>
                </div>
                <div className="ml-auto flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-works animate-pulse inline-block" />
                  <span className="text-xs font-mono text-works">Enrolling</span>
                </div>
              </div>

              <div className="h-px bg-white/08" />

              <div className="space-y-4">
                {[
                  { label: "Active Trainees",      val: 4 },
                  { label: "Program Graduates",    val: 12 },
                  { label: "Placements",           val: 9 },
                  { label: "Avg. Wage ($/hr)",     val: 14, suf: "+" },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between">
                    <span className="text-[13px] font-mono text-white/35 uppercase tracking-wider">{r.label}</span>
                    <span className="text-base font-black text-white font-mono">
                      <CountUp to={r.val} suffix={r.suf ?? ""} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-px bg-white/08" />
              <Link href="/works">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-white/40 hover:text-white uppercase tracking-wide transition-colors">
                  WORKS program <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* ── MATERIAL RECOVERY BREAKDOWN ───────────────────────────────────── */}
        <section className="grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">
              Material Recovery
            </h2>
            <p className="text-base text-white/50 mb-10 leading-relaxed">
              Every unit deconstructed through SPRINGS yields recoverable commodity streams. Steel, foam, and fiber are all separated and sold to certified processors — revenue that funds the full Kernovate mission.
            </p>
            <div className="space-y-6">
              <MaterialBar label="Foam (25–30%)"        pct={28} lbs={foamLbs} />
              <MaterialBar label="Fiber / Fabric (25%)" pct={25} lbs={fiberLbs} />
              <MaterialBar label="Steel Springs (12%)"  pct={12} lbs={steelLbs} />
              <MaterialBar label="Wood / Frame (8%)"    pct={8}  lbs={woodLbs} />
            </div>
            <p className="text-xs font-mono text-white/25 mt-6">
              Based on average material recovery rates per processed unit. Actual yield varies by mattress type and condition.
            </p>
          </div>

          <div className="border border-white/10 overflow-hidden">
            <div className="bg-white/03 border-b border-white/08 px-6 py-4">
              <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Landfill Avoidance — Cumulative</p>
            </div>
            <div className="p-8 space-y-6 bg-surface-base">
              {[
                { label: "Total Weight Diverted", val: stats?.totalWeightLbs ?? 35495, suffix: " lbs" },
                { label: "Equivalent Tonnage",    val: stats?.lifetimeTonnageDiverted ?? 17.75, dec: 2, suffix: " tons" },
                { label: "CO₂ Avoided (est.)",    val: 12, suffix: " tons CO₂e" },
                { label: "Landfill Space Saved",  val: 892, suffix: " cu ft (est.)" },
              ].map((r) => (
                <div key={r.label} className="flex items-end justify-between border-b border-white/06 pb-4 last:border-0 last:pb-0">
                  <span className="text-[13px] font-mono text-white/40 uppercase tracking-wider">{r.label}</span>
                  <span className="text-2xl font-black text-white font-mono leading-none">
                    <CountUp to={r.val} decimals={r.dec ?? 0} suffix={r.suffix} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── GEOGRAPHIC FOOTPRINT ──────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/03 border-b border-white/08 px-6 py-4">
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Geographic Footprint — Central Illinois</p>
          </div>
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/08">
            <div className="p-8 bg-surface-base">
              <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4">McLean County, Illinois</h3>
              <p className="text-base text-white/55 leading-relaxed mb-6">
                Kernovate's primary service area covers McLean County — including Bloomington and Normal — with an estimated 170,000 residents and one of the highest municipal solid waste volumes in downstate Illinois.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Population Served", val: "~170,000" },
                  { label: "Service Cities", val: "Bloomington, Normal" },
                  { label: "Active Agencies", val: `${stats?.totalAgencies ?? 24}` },
                  { label: "Est. County Coverage", val: "McLean + adjacent" },
                ].map((item) => (
                  <div key={item.label} className="border border-white/06 p-4">
                    <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-1">{item.label}</p>
                    <p className="text-lg font-black text-white">{item.val}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-8 bg-surface-card">
              <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4">Illinois Context</h3>
              <div className="space-y-5 text-base text-white/55 leading-relaxed">
                <p>Illinois landfills receive an estimated 1.5–2 million mattresses annually — with McLean County contributing tens of thousands of units each year.</p>
                <p>As Illinois municipal solid waste policy evolves, mattress recycling capacity in Central Illinois remains severely underdeveloped. Kernovate operates as the only dedicated mattress deconstruction facility in the region.</p>
                <p>Commercial accounts — hotels, universities, property managers — represent the largest single volume opportunity for diversion growth in McLean County.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── SINCE 2024 ────────────────────────────────────────────────────── */}
        <section className="text-center py-8">
          <p className="text-xs font-mono text-white/25 uppercase tracking-[0.2em] mb-3">All data reflects operations since program launch</p>
          <p className="text-4xl font-black text-white/10 font-mono">EST. 2024 — BLOOMINGTON, ILLINOIS</p>
          <p className="text-xs font-mono text-white/20 uppercase tracking-[0.2em] mt-3">EIN: 41-2681068 · 501(c)(3) Nonprofit</p>
        </section>

        {/* ── CTA STRIP ─────────────────────────────────────────────────────── */}
        <section className="border border-white/10 overflow-hidden">
          <div className="bg-white/03 border-b border-white/08 px-6 py-4">
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest">Add to the Impact</p>
          </div>
          <div className="p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 bg-surface-base">
            <div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-3">Every Unit Counts</h3>
              <p className="text-base text-white/55 max-w-lg leading-relaxed">
                Schedule a pickup, refer a client, or make a donation — every action directly grows these numbers.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Link href="/schedule-pickup">
                <button data-testid="impact-cta-pickup" className="inline-flex items-center gap-2 bg-springs hover:bg-springs/85 text-white font-black py-4 px-7 transition-all text-sm tracking-wide uppercase">
                  <Truck className="w-4 h-4" />
                  Schedule Pickup
                </button>
              </Link>
              <Link href="/beds">
                <button className="inline-flex items-center gap-2 border border-white/15 hover:border-white/35 text-white/65 hover:text-white font-bold py-4 px-7 transition-all text-sm tracking-wide uppercase">
                  <BedDouble className="w-4 h-4" />
                  BEDS Program
                </button>
              </Link>
              <Link href="/donate">
                <button data-testid="impact-cta-donate" className="inline-flex items-center gap-2 bg-action hover:bg-action/90 text-surface-base font-black py-4 px-7 transition-all text-sm tracking-wide uppercase">
                  <Heart className="w-4 h-4" />
                  Donate
                </button>
              </Link>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
