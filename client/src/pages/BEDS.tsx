import { Link } from "wouter";
import { useMetrics } from "@/hooks/use-metrics";
import { SectionHeader } from "@/components/SectionHeader";
import { ImpactTicker } from "@/components/ImpactTicker";
import { ArrowRight, BarChart3, Loader2, Building2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function BEDS() {
  const { data: metrics, isLoading, isError } = useMetrics();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero */}
      <div className="bg-secondary/30 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-bold text-4xl md:text-6xl text-primary mb-6"
          >
            BEDS Program
          </motion.h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Beds Emergency Delivery Service.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-24">
          <div className="order-2 lg:order-1">
            {/* happy child sleeping in bed */}
            <img 
              src="https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80" 
              alt="Child sleeping peacefully" 
              className="rounded-3xl shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500"
            />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeader title="More Than Just a Bed" />
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              For many families in crisis, a bed is a luxury they cannot afford. Children sleep on floors, sofas, or shared spaces, affecting their health, education, and self-esteem.
            </p>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              The BEDS Program takes high-quality donated mattresses, professionally sanitizes them, and delivers them directly to households in need identified by our partner agencies.
            </p>
            
            <div className="bg-accent/10 border border-accent p-6 rounded-2xl mb-8">
              <h4 className="font-bold text-primary text-lg mb-2" data-testid="text-need-help">Need Help?</h4>
              <p className="text-muted-foreground mb-4">
                If you or someone you know needs a bed, please submit a referral request through one of our housing partner agencies.
              </p>
            </div>

            <Card className="p-6 mb-8">
              <h4 className="font-bold text-primary text-lg mb-4" data-testid="text-housing-partners">Housing Partners</h4>
              <p className="text-muted-foreground mb-6">
                Are you a housing agency or case worker? Access our referral portal to schedule a delivery or warehouse pickup for your clients.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href="/referral-portal">
                  <Button data-testid="link-referral-portal" className="gap-2">
                    <Building2 className="w-4 h-4" />
                    Agency Referral Portal
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>

        {/* Impact Ticker */}
        <div className="-mx-4 sm:-mx-6 lg:-mx-8">
          <ImpactTicker />
        </div>

        {/* Impact Snapshot */}
        <div className="bg-primary rounded-3xl p-8 md:p-12 text-white shadow-2xl relative overflow-hidden">
          {/* Decorative pattern */}
          <div className="absolute top-0 right-0 p-12 opacity-5">
            <BarChart3 className="w-64 h-64" />
          </div>

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 border-b border-white/20 pb-8">
              <div>
                <h2 className="font-display font-bold text-3xl md:text-4xl mb-2">Impact Snapshot</h2>
                <p className="text-white/80">Real-time data from the Kernovate program.</p>
              </div>
              <div className="mt-4 md:mt-0 px-4 py-2 bg-white/10 rounded-full text-sm font-medium backdrop-blur-sm">
                Metrics updated automatically
              </div>
            </div>

            {isLoading ? (
              <div className="h-64 flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-accent" />
              </div>
            ) : isError ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl">
                <p className="text-white/60">Unable to load metrics at this time.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {Object.entries(metrics || {}).map(([key, value], index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-sm p-6 rounded-2xl border border-white/10 hover:bg-white/20 transition-colors"
                  >
                    <p className="text-sm font-medium text-accent uppercase tracking-wider mb-2">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                    <p className="font-display font-bold text-4xl md:text-5xl">{value}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
