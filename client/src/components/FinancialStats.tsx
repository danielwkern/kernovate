import { useQuery } from "@tanstack/react-query";
import { DollarSign, Landmark, Clock, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface FinancialOverview {
  availableBalance: number;
  pendingBalance: number;
}

function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

function StatCard({
  icon: Icon,
  label,
  value,
  iconColor,
  valueColor,
  testId,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  iconColor: string;
  valueColor: string;
  testId: string;
}) {
  return (
    <div
      className="bg-[#1B2A4A] border border-white/10 rounded-xl p-4 flex items-center gap-4"
      data-testid={testId}
    >
      <div className={`p-2.5 rounded-lg bg-white/5 ${iconColor}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-[11px] text-white/50 uppercase tracking-wider mb-0.5">{label}</p>
        <p className={`text-xl font-bold leading-none ${valueColor}`} data-testid={`${testId}-value`}>
          {value}
        </p>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-[#1B2A4A] border border-white/10 rounded-xl p-4 flex items-center gap-4">
      <Skeleton className="w-10 h-10 rounded-lg bg-white/10" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-24 bg-white/10" />
        <Skeleton className="h-6 w-28 bg-white/10" />
      </div>
    </div>
  );
}

export default function FinancialStats() {
  const { data, isLoading, isError } = useQuery<FinancialOverview>({
    queryKey: ["/api/admin/financial-overview"],
    refetchInterval: 60000,
  });

  return (
    <div className="mb-6" data-testid="section-financial-overview">
      <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-3 flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-[#FF6B35]" />
        Financial Overview
      </h2>

      {isError ? (
        <div
          className="bg-red-900/20 border border-red-500/30 rounded-xl p-4 flex items-center gap-3 text-red-400"
          data-testid="financial-overview-error"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">Unable to load financial data. Please try again later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {isLoading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              <StatCard
                icon={DollarSign}
                label="Available Balance"
                value={formatUSD(data?.availableBalance ?? 0)}
                iconColor="text-green-400"
                valueColor="text-green-400"
                testId="card-available-balance"
              />
              <StatCard
                icon={Clock}
                label="Pending Balance"
                value={formatUSD(data?.pendingBalance ?? 0)}
                iconColor="text-yellow-400"
                valueColor="text-yellow-400"
                testId="card-pending-balance"
              />
              <div
                className="bg-[#1B2A4A] border border-white/10 rounded-xl p-4 flex items-center gap-4"
                data-testid="card-bank-balance"
              >
                <div className="p-2.5 rounded-lg bg-white/5 text-blue-400">
                  <Landmark className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] text-white/50 uppercase tracking-wider mb-0.5">Bank Account Balance</p>
                  <p className="text-base font-semibold text-white/40 leading-none" data-testid="card-bank-balance-value">
                    Plaid integration coming soon
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
