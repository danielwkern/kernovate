import { Heart, HandHeart, Leaf, Truck, Bed } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function Donate() {
  const zeffyModalUrl = "https://www.zeffy.com/embed/donation-form/donate-to-change-lives-8254?modal=true";

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="bg-primary/5 py-10 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-primary mx-auto mb-6 shadow-xl"
          >
            <Heart className="w-8 h-8 fill-current" />
          </motion.div>
          <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl text-primary mb-6">
            Support Our Mission
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Your generous donation helps us keep our trucks running, our team employed, and beds delivered to families in need.
          </p>
          <Button size="lg" asChild data-testid="button-donate-hero">
            <a href={zeffyModalUrl}>
              <HandHeart className="w-5 h-5 mr-2" />
              Donate Now
            </a>
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">

        <Card className="overflow-hidden" data-testid="card-donation-thermometer">
          <div className="p-6 md:p-8">
            <h2 className="font-display font-bold text-2xl text-primary mb-2 text-center">
              Our Fundraising Progress
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              Help us reach our goal and make an even bigger impact in McLean County.
            </p>
            <div className="w-full max-w-2xl mx-auto" style={{ position: 'relative', overflow: 'hidden', paddingTop: '120px' }}>
              <iframe
                title="Donation progress powered by Zeffy"
                style={{
                  position: 'absolute',
                  border: 0,
                  top: 0,
                  left: 0,
                  bottom: 0,
                  right: 0,
                  width: '100%',
                  height: '120px',
                }}
                src="https://www.zeffy.com/embed/thermometer/donate-to-change-lives-8254"
                data-testid="iframe-donation-thermometer"
              />
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden" data-testid="card-donate-action">
          <div className="p-8 md:p-12 text-center">
            <h3 className="font-display font-bold text-2xl text-primary mb-4">
              Make a Difference Today
            </h3>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              Every dollar goes directly toward diverting mattresses from landfills and providing beds to families in need. Donations are processed securely through Zeffy with zero platform fees.
            </p>
            <Button size="lg" asChild data-testid="button-donate-main">
              <a href={zeffyModalUrl}>
                <Heart className="w-5 h-5 mr-2" />
                Donate Now
              </a>
            </Button>
            <p className="text-xs text-muted-foreground mt-4">
              100% of your donation goes to Kernovate — Zeffy charges no platform fees.
            </p>
          </div>
        </Card>

        <div>
          <h4 className="font-display font-bold text-xl text-primary mb-6 text-center">Your Impact</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { amount: "$50", desc: "covers fuel for 10 deliveries", icon: Truck },
              { amount: "$100", desc: "sanitizes 5 mattresses", icon: Leaf },
              { amount: "$250", desc: "sponsors a full bed set", icon: Bed },
              { amount: "$500", desc: "keeps 50 mattresses out of landfill", icon: HandHeart },
            ].map((item, i) => (
              <Card key={i} className="p-4" data-testid={`card-impact-${i}`}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground flex-shrink-0">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-primary">{item.amount}</span>
                    <span className="text-muted-foreground"> {item.desc}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="bg-secondary/50 rounded-md p-6 text-center text-sm text-muted-foreground">
          Kernovate is a registered 501(c)(3) nonprofit. All donations are tax-deductible.
        </div>
      </div>
    </div>
  );
}
