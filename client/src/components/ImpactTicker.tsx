import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Recycle, BedDouble, Scale, Truck, Leaf, Gauge, Building2, Users, Heart } from "lucide-react";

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

interface ImpactTickerProps {
  variant?: "recycling" | "beds";
}

// Mechanical easing
const MECHANICAL = [0.25, 1, 0.5, 1] as const;

export function ImpactTicker({ variant = "recycling" }: ImpactTickerProps) {
  const { data: stats, isLoading } = useImpactStats();

  if (isLoading || !stats) return null;

  const recyclingItems = [
    { label: "TONS DIVERTED",      value: stats.lifetimeTonnageDiverted.toFixed(1), icon: Scale },
    { label: "LBS RECOVERED",      value: stats.totalWeightLbs.toLocaleString(),     icon: Gauge },
    { label: "ITEMS PROCESSED",    value: stats.totalItemsProcessed.toLocaleString(), icon: Recycle },
    { label: "PICKUPS COMPLETED",  value: stats.totalPickups.toString(),              icon: Truck },
  ];

  const bedsItems = [
    { label: "HOUSEHOLDS HELPED",  value: stats.totalHouseholdsHelped.toString(),   icon: Users },
    { label: "BEDS DELIVERED",     value: stats.bedsDelivered.toString(),            icon: BedDouble },
    { label: "REFERRALS FULFILLED",value: stats.totalReferrals.toString(),           icon: Heart },
    { label: "PARTNER AGENCIES",   value: stats.totalAgencies.toString(),            icon: Building2 },
  ];

  const items = variant === "beds" ? bedsItems : recyclingItems;

  const statusTag =
    variant === "beds"
      ? "BEDS // EMERGENCY LOGISTICS — No family turned away."
      : "SPRINGS // LANDFILL DIVERSION — Contributing to McLean County's 51% recycling milestone.";

  return (
    <div className="bg-primary border-y border-[#2F6B45]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">

        {/* Metric row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[#2F6B45]/20">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.3, ease: MECHANICAL }}
              className="flex items-center gap-3 bg-primary px-4 py-3"
              data-testid={`impact-stat-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {/* Icon — square container, no rounded-full */}
              <div className="w-8 h-8 border border-[#2F6B45]/40 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-4 h-4 text-[#D9A441]" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-white leading-none font-display">{item.value}</p>
                <p className="text-[9px] text-white/50 font-mono font-bold tracking-[0.18em] uppercase mt-0.5">{item.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Status tag */}
        <div className="mt-3 flex items-center justify-center gap-2">
          <Leaf className="w-3 h-3 text-[#D9A441]" />
          <p className="text-[9px] text-white/40 font-mono tracking-widest uppercase text-center" data-testid="text-milestone-badge">
            {statusTag}
          </p>
        </div>

      </div>
    </div>
  );
}
