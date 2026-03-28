import { SectionHeader } from "@/components/SectionHeader";
import { MattressLayersExplorer } from "@/components/MattressLayersExplorer";
import { ImpactTicker } from "@/components/ImpactTicker";
import { CheckCircle2, Truck, Users, Building2, Warehouse } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function Recycling() {
  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-primary text-white py-10 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/40"></div>
        {/* recycling center mattress stack */}
        <div className="absolute inset-0 mix-blend-overlay opacity-20" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=1920&q=80")' }}></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6"
          >
            Mattress Recycling
          </motion.h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
            Transforming waste into opportunity.
          </p>
        </div>
      </div>
      <ImpactTicker variant="recycling" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-16 items-start">
          <div>
            <SectionHeader 
              title="Why Recycle?" 
              subtitle="Mattresses are a nightmare for landfills, but a resource for us."
            />
            <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
              <p>
                Every year, thousands of mattresses end up in McLean County landfills. They take up massive amounts of space, create air pockets that can trap dangerous gases, and jam heavy machinery.
              </p>
              <p>
                At Kernovate, we see things differently. Up to <strong>90% of a mattress</strong> can be recycled. Steel springs, foam, wood, and fibers can all be reclaimed and given a new life.
              </p>
              <p>Even better, mattresses that are in good condition are sanitized and refurbished through our BEDS Program, going directly to local families in need. Hands down the best thing about mattress recylcing are the JOBS it creates! </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {["Diverts Landfill Waste", "Recovers Valuable Materials", "Supports Local Families", "Creates Green Jobs"].map((item, i) => (
                <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-xl border border-border shadow-sm">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  <span className="font-semibold text-primary">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-secondary/20 p-8 rounded-3xl border border-secondary">
            <h3 className="font-display font-bold text-2xl text-primary mb-8">Who Can Participate?</h3>
            
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-2">Individuals</h4>
                  <p className="text-muted-foreground">Drop off your old mattress at our facility or schedule a residential pickup for a small fee.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-2">Property Managers</h4>
                  <p className="text-muted-foreground">We offer bulk pickup services for apartment complexes and hotels. Keep your property clean and green.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                  <Warehouse className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-2">Retailers & Organizations</h4>
                  <p className="text-muted-foreground">Partner with us to offer recycling services to your customers when delivering new furniture.</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-primary/10">
              <Link href="/schedule-pickup">
                <button className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2" data-testid="button-schedule-pickup">
                  <Truck className="w-5 h-5" />
                  <span>Schedule a Pickup — $30</span>
                </button>
              </Link>
              <p className="text-center text-sm text-muted-foreground mt-4">Or call us at (309) 846-1070 for drop-off scheduling.</p>
            </div>
          </div>
        </div>
      </div>
      {/* Interactive Mattress Layers Section */}
      <div className="bg-secondary/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MattressLayersExplorer />
        </div>
      </div>
    </div>
  );
}
