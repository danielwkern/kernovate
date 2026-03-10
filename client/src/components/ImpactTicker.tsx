import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Recycle, BedDouble, Scale, Award } from "lucide-react";

interface ImpactStats {
  lifetimeTonnageDiverted: number;
  totalWeightLbs: number;
  totalHouseholdsHelped: number;
  totalItemsProcessed: number;
  bedsDelivered: number;
  totalReferrals: number;
  totalPickups: number;
  totalIntakes: number;
}

export function useImpactStats() {
  return useQuery<ImpactStats>({
    queryKey: ["/api/impact-stats"],
  });
}

export function ImpactTicker() {
  const { data: stats, isLoading } = useImpactStats();

  if (isLoading || !stats) return null;

  const items = [
    {
      label: "Tons Diverted",
      value: stats.lifetimeTonnageDiverted.toFixed(1),
      icon: Scale,
    },
    {
      label: "Households Helped",
      value: stats.totalHouseholdsHelped.toString(),
      icon: BedDouble,
    },
    {
      label: "Items Processed",
      value: stats.totalItemsProcessed.toLocaleString(),
      icon: Recycle,
    },
  ];

  return (
    <div className="bg-primary/95 backdrop-blur-sm border-y border-primary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
          {items.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3 justify-center sm:justify-start"
              data-testid={`impact-stat-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white leading-none">{item.value}</p>
                <p className="text-xs text-white/70 font-medium uppercase tracking-wider">{item.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-2">
          <Award className="w-3.5 h-3.5 text-accent" />
          <p className="text-xs text-white/60 text-center" data-testid="text-milestone-badge">
            Contributing to McLean County's historic 51% recycling milestone.
          </p>
        </div>
      </div>
    </div>
  );
}
