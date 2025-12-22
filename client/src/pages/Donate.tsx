import { SectionHeader } from "@/components/SectionHeader";
import { Check, Heart } from "lucide-react";
import { motion } from "framer-motion";

export default function Donate() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="bg-primary/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-primary mx-auto mb-6 shadow-xl"
          >
            <Heart className="w-8 h-8 fill-current" />
          </motion.div>
          <h1 className="font-display font-bold text-4xl md:text-6xl text-primary mb-6">
            Support Our Mission
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your generous donation helps us keep our trucks running, our team employed, and beds delivered to families in need.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-3xl shadow-xl border border-border overflow-hidden">
          <div className="p-8 md:p-12">
            <h3 className="font-display font-bold text-2xl text-primary mb-6 text-center">Choose a Donation Method</h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              {/* Stripe Placeholder */}
              <button className="flex flex-col items-center justify-center p-8 border-2 border-primary/10 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all group">
                <span className="font-display font-bold text-3xl text-primary group-hover:scale-110 transition-transform mb-2">Stripe</span>
                <span className="text-muted-foreground text-sm">Credit / Debit Card</span>
              </button>

              {/* PayPal Placeholder */}
              <button className="flex flex-col items-center justify-center p-8 border-2 border-primary/10 rounded-2xl hover:border-primary hover:bg-primary/5 transition-all group">
                <span className="font-display font-bold text-3xl text-blue-700 group-hover:scale-110 transition-transform mb-2">PayPal</span>
                <span className="text-muted-foreground text-sm">Fast & Secure</span>
              </button>
            </div>

            <div className="mt-12">
              <h4 className="font-bold text-lg mb-4 text-center">Your Impact</h4>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  "$50 covers fuel for 10 deliveries",
                  "$100 sanitizes 5 mattresses",
                  "$250 sponsors a full bed set",
                  "$500 keeps 50 mattresses out of landfill"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-secondary/20 rounded-xl">
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white flex-shrink-0">
                      <Check className="w-3 h-3" />
                    </div>
                    <span className="text-primary font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="bg-secondary/50 p-6 text-center text-sm text-muted-foreground">
            Kernovate is a registered 501(c)(3) nonprofit. All donations are tax-deductible.
          </div>
        </div>
      </div>
    </div>
  );
}
