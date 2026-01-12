import { Link } from "wouter";
import { Recycle, Truck, Leaf, CheckCircle, Shield, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import MattressExplorer from "@/components/MattressExplorer";

export default function MattressRecycling() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" data-testid="link-home">
            <span className="text-2xl font-bold text-gradient-eco">Kernovate</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
            <Link href="/mattress-recycling" className="text-primary font-medium">Mattress Recycling</Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-eco opacity-5" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(152_60%_38%/0.08),transparent_50%)]" />
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
              <Leaf className="w-4 h-4" />
              Eco-Friendly Recycling
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Mattress Recycling<br />
              <span className="text-gradient-eco">Made Simple</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl leading-relaxed">
              Don't let your old mattress end up in a landfill. We'll pick it up, break it down, 
              and recycle up to 90% of the materials. One flat rate, zero hassle.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button size="lg" className="text-lg px-8 py-6 gradient-eco hover:opacity-90 transition-opacity shadow-lg" data-testid="button-schedule-pickup">
                  Schedule Pickup — $30
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6" data-testid="button-learn-more">
                  Learn More
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card border-y border-border">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl gradient-eco flex items-center justify-center shadow-md">
                <Truck className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Free Pickup</h3>
                <p className="text-muted-foreground text-sm">We come to you</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl gradient-eco flex items-center justify-center shadow-md">
                <Recycle className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">90% Recycled</h3>
                <p className="text-muted-foreground text-sm">Materials repurposed</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl gradient-eco flex items-center justify-center shadow-md">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Flat Rate</h3>
                <p className="text-muted-foreground text-sm">$30, no surprises</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20" id="how-it-works">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Three simple steps to responsibly recycle your mattress
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative p-8 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full gradient-eco flex items-center justify-center text-white font-bold text-sm shadow-md">
                1
              </div>
              <Clock className="w-10 h-10 text-primary mb-4 mt-2" />
              <h3 className="text-xl font-semibold text-foreground mb-2">Schedule Online</h3>
              <p className="text-muted-foreground leading-relaxed">
                Pick a convenient date and time that works for you. Our calendar shows real-time availability.
              </p>
            </div>
            <div className="relative p-8 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full gradient-eco flex items-center justify-center text-white font-bold text-sm shadow-md">
                2
              </div>
              <Truck className="w-10 h-10 text-primary mb-4 mt-2" />
              <h3 className="text-xl font-semibold text-foreground mb-2">We Pick Up</h3>
              <p className="text-muted-foreground leading-relaxed">
                Our team arrives at your door. We handle the heavy lifting — just point us to the mattress.
              </p>
            </div>
            <div className="relative p-8 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -top-4 left-8 w-8 h-8 rounded-full gradient-eco flex items-center justify-center text-white font-bold text-sm shadow-md">
                3
              </div>
              <Recycle className="w-10 h-10 text-primary mb-4 mt-2" />
              <h3 className="text-xl font-semibold text-foreground mb-2">We Recycle</h3>
              <p className="text-muted-foreground leading-relaxed">
                Your mattress is broken down and recycled. Steel springs, foam, fabric — all repurposed.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-card border-y border-border" id="whats-inside">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">What's Inside a Mattress?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Click to explore the materials that can be recovered and recycled.
            </p>
          </div>
          <MattressExplorer />
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                What's Included in Your Pickup
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">One mattress (any size)</p>
                    <p className="text-muted-foreground text-sm">Twin, Full, Queen, King, California King</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">One box spring</p>
                    <p className="text-muted-foreground text-sm">Matching or standalone box spring</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Doorstep pickup</p>
                    <p className="text-muted-foreground text-sm">Just leave it outside, we'll handle the rest</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Eco-friendly recycling</p>
                    <p className="text-muted-foreground text-sm">Certificate available upon request</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-accent to-background p-8 rounded-2xl border border-border">
              <div className="text-center">
                <p className="text-muted-foreground mb-2">Flat Rate Pricing</p>
                <div className="text-5xl font-bold text-foreground mb-2">$30</div>
                <p className="text-muted-foreground mb-6">One mattress + one box spring</p>
                <Link href="/schedule-pickup">
                  <Button size="lg" className="w-full gradient-eco hover:opacity-90 transition-opacity text-lg py-6" data-testid="button-schedule-pickup-cta">
                    Schedule Pickup
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <p className="text-xs text-muted-foreground mt-4">
                  Service area: Greater Metro Area. Additional items available at checkout.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Policies</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="p-6 rounded-xl bg-card border border-border">
              <h3 className="font-semibold text-foreground mb-2">Cancellation Policy</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Cancel or reschedule at no charge up to 24 hours before your pickup. 
                Cancellations within 24 hours may be subject to a $15 fee.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border">
              <h3 className="font-semibold text-foreground mb-2">Service Area</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                We currently serve the Greater Metro Area. Enter your zip code during checkout 
                to confirm service availability in your location.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 bg-card border-t border-border">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <span className="text-xl font-bold text-gradient-eco">Kernovate</span>
            <p className="text-muted-foreground text-sm">
              © 2025 Kernovate. Eco-friendly recycling solutions.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}