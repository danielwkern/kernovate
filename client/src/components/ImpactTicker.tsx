import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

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

export function useImpactStats() {
  return useQuery<ImpactStats>({
    queryKey: ["/api/impact-stats"],
  });
}

function useCountUp(
  target: number,
  {
    duration = 1600,
    decimals = 0,
    delay = 0,
  }: { duration?: number; decimals?: number; delay?: number } = {}
) {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || target === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const timeoutId = setTimeout(() => {
            let startTime: number | null = null;
            const tick = (ts: number) => {
              if (!startTime) startTime = ts;
              const elapsed = ts - startTime;
              const progress = Math.min(elapsed / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              setCurrent(target * eased);
              if (progress < 1) {
                rafId.current = requestAnimationFrame(tick);
              } else {
                setCurrent(target);
              }
            };
            rafId.current = requestAnimationFrame(tick);
          }, delay);
          return () => clearTimeout(timeoutId);
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    };
  }, [target, duration, delay]);

  const display =
    decimals > 0
      ? current.toFixed(decimals)
      : Math.floor(current).toLocaleString();

  return { containerRef, display };
}

interface StatProps {
  label: string;
  unit: string;
  target: number;
  decimals?: number;
  delay?: number;
  testId?: string;
}

function TelemetryStat({ label, unit, target, decimals = 0, delay = 0, testId }: StatProps) {
  const { containerRef, display } = useCountUp(target, { decimals, delay, duration: 1800 });

  return (
    <div
      ref={containerRef}
      className="px-4 sm:px-6 py-5 first:pl-0 last:border-r-0 border-b sm:border-b-0 border-white/08 last:sm:pr-0 relative"
      data-testid={testId}
    >
      {/* label — 12px mono, gray, secondary */}
      <p className="text-xs font-mono text-white/40 uppercase tracking-widest mb-2 leading-tight">
        {label}
      </p>

      {/* value — monospace digital clock style */}
      <p className="text-4xl sm:text-5xl font-black text-white font-mono leading-none tabular-nums tracking-tight select-none">
        {display}
      </p>

      {/* unit — 12px mono, very dim */}
      <p className="text-xs font-mono text-white/25 tracking-widest mt-2 uppercase">
        {unit}
      </p>
    </div>
  );
}

interface ImpactTickerProps {
  variant?: "recycling" | "beds";
}

export function ImpactTicker({ variant = "recycling" }: ImpactTickerProps) {
  const { data: stats, isLoading } = useImpactStats();

  if (isLoading || !stats) return null;

  const recyclingStats: StatProps[] = [
    { label: "System Diversion Rate", unit: "Tons Recovered", target: stats.lifetimeTonnageDiverted, decimals: 1, delay: 0, testId: "impact-stat-system-diversion-rate" },
    { label: "Material Weight", unit: "Lbs Processed", target: stats.totalWeightLbs, decimals: 0, delay: 120, testId: "impact-stat-material-weight" },
    { label: "Items Processed", unit: "Total Units", target: stats.totalItemsProcessed, decimals: 0, delay: 240, testId: "impact-stat-items-processed" },
    { label: "Pickups Completed", unit: "Operations", target: stats.totalPickups, decimals: 0, delay: 360, testId: "impact-stat-pickups-completed" },
  ];

  const bedsStats: StatProps[] = [
    { label: "Households Served", unit: "Active Cases", target: stats.totalHouseholdsHelped, decimals: 0, delay: 0, testId: "impact-stat-households-served" },
    { label: "Bed Deployments", unit: "Units Delivered", target: stats.bedsDelivered, decimals: 0, delay: 120, testId: "impact-stat-bed-deployments" },
    { label: "Referrals Fulfilled", unit: "Agency Intake", target: stats.totalReferrals, decimals: 0, delay: 240, testId: "impact-stat-referrals-fulfilled" },
    { label: "Partner Network", unit: "Active Agencies", target: stats.totalAgencies, decimals: 0, delay: 360, testId: "impact-stat-partner-network" },
  ];

  const items = variant === "beds" ? bedsStats : recyclingStats;

  return (
    <div className="bg-[#030d16] border-y border-white/10 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.025] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* header bar — status dot stays green; label text is gray */}
        <div className="flex items-center justify-between py-3 border-b border-white/08">
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-1.5 bg-[#2F6B45] animate-pulse inline-block" />
            <span className="text-xs font-mono text-white/40 tracking-widest uppercase">
              {variant === "beds"
                ? "BEDS Program — Active Deployment Metrics"
                : "SPRINGS Program — Live Operations Telemetry"}
            </span>
          </div>
          <span className="hidden sm:block text-xs font-mono text-white/20 tracking-wider">
            Q2 2026 — McLean County, IL
          </span>
        </div>

        {/* stat cells */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-white/08">
          {items.map((item) => (
            <TelemetryStat key={item.label} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
}
