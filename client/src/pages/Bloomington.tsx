import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Recycle, Clock, Phone, DollarSign, CheckCircle, XCircle, Heart, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/SectionHeader";
import { ImpactTicker } from "@/components/ImpactTicker";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Kernovate Inc.",
  "description": "501(c)(3) nonprofit mattress recycling center in Bloomington, IL. Free drop-off, low-cost pickup, and the BEDS Program delivering free beds to families in need.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "107 Caroline St",
    "addressLocality": "Bloomington",
    "addressRegion": "IL",
    "postalCode": "61701",
    "addressCountry": "US"
  },
  "telephone": "+1-309-846-1070",
  "email": "info@kernovate.com",
  "url": "https://kernovate.com/bloomington",
  "areaServed": "Bloomington, IL",
  "openingHoursSpecification": [{
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    "opens": "09:00",
    "closes": "18:00"
  }],
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 40.4800155,
    "longitude": -89.0181572
  },
  "priceRange": "$"
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Where do I bring my mattress in Bloomington?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "107 Caroline St, Bloomington, IL 61701. We're open Monday through Saturday, 9 AM to 6 PM. No appointment needed — drive up, unload, and you're on your way."
      }
    },
    {
      "@type": "Question",
      "name": "How much does mattress recycling cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Drop-off is free for Bloomington residents. In-home pickup is $40 flat rate within 25 miles of our facility, which covers Bloomington, Normal, and most of Central Illinois."
      }
    },
    {
      "@type": "Question",
      "name": "Can I get a free bed through the BEDS Program directly?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "No — we don't take bed requests directly from individuals. BEDS deliveries are coordinated through case managers at local social service agencies. If you're not already connected to one, call 2-1-1 (United Way's free referral line) and they'll match you with the right organization."
      }
    },
    {
      "@type": "Question",
      "name": "Do you pick up mattresses from apartments?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Our flat-rate pickup fee covers apartments, condos, houses, and dorms in Bloomington — same price, same crew, same process. If you're on a higher floor without elevator access, let us know when you book so we bring enough crew."
      }
    },
    {
      "@type": "Question",
      "name": "Is my donation to Kernovate tax-deductible?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Monetary donations and mattress donations to Kernovate Inc. are tax-deductible — we're a 501(c)(3) public charity (EIN 41-2681068). Ask for a donation receipt at drop-off, or request one by email at info@kernovate.com. Residential pickup fees are not tax-deductible since you're receiving a service in exchange."
      }
    }
  ]
};

const faqItems = [
  {
    q: "Where do I bring my mattress in Bloomington?",
    a: "107 Caroline St, Bloomington, IL 61701. We're open Monday through Saturday, 9 AM to 6 PM. No appointment needed — drive up, unload, and you're on your way.",
  },
  {
    q: "How much does mattress recycling cost?",
    a: "Drop-off is free for Bloomington residents. In-home pickup is $40 flat rate within 25 miles of our facility, which covers Bloomington, Normal, and most of Central Illinois.",
  },
  {
    q: "Can I get a free bed through the BEDS Program directly?",
    a: "No — we don't take bed requests directly from individuals. BEDS deliveries are coordinated through case managers at local social service agencies. If you're not already connected to one, call 2-1-1 (United Way's free referral line) and they'll match you with the right organization.",
  },
  {
    q: "Do you pick up mattresses from apartments?",
    a: "Yes. Our flat-rate pickup fee covers apartments, condos, houses, and dorms in Bloomington — same price, same crew, same process. If you're on a higher floor without elevator access, let us know when you book so we bring enough crew.",
  },
  {
    q: "Is my donation to Kernovate tax-deductible?",
    a: "Monetary donations and mattress donations to Kernovate Inc. are tax-deductible — we're a 501(c)(3) public charity (EIN 41-2681068). Ask for a donation receipt at drop-off, or request one by email at info@kernovate.com. Residential pickup fees are not tax-deductible since you're receiving a service in exchange.",
  },
];

export default function Bloomington() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hero */}
      <div className="bg-primary text-white py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-2 text-accent mb-4">
              <MapPin className="w-5 h-5" />
              <span className="font-medium">Bloomington, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              Mattress Recycling in Bloomington, IL
            </h1>
            <p className="text-lg md:text-xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate Inc. is a 501(c)(3) nonprofit mattress recycling center headquartered at 107 Caroline St in Bloomington. We deconstruct mattresses and box springs by hand — separating the steel, foam, fiber, and wood so each component can be recycled rather than landfilled. Proceeds and recovered materials fund our BEDS Program, delivering free beds to local families through our partner agencies across Central Illinois.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button
                  size="lg"
                  className="bg-accent text-primary hover:bg-accent/90 font-bold gap-2"
                  data-testid="button-bloomington-primary-cta"
                >
                  Schedule a Pickup
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a
                href="https://www.google.com/maps/search/?api=1&query=107+Caroline+St+Bloomington+IL+61701"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-bloomington-secondary-cta"
                className="inline-flex items-center gap-2 text-white/80 hover:text-white underline underline-offset-4 transition-colors font-medium"
              >
                <MapPin className="w-4 h-4" />
                Get Directions to 107 Caroline St
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">

        {/* Section 1 — Drop-Off */}
        <section data-testid="section-bloomington-1">
          <SectionHeader title="Drop Off Your Mattress in Bloomington" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Free drop-off is available at our Bloomington facility six days a week. No appointment needed — pull up, unload, and you're done in minutes.
              </p>

              <div className="space-y-3 mt-6">
                {[
                  { icon: MapPin, label: "Address", value: "107 Caroline St, Bloomington, IL 61701" },
                  { icon: Clock, label: "Hours", value: "Monday – Saturday, 9 AM – 6 PM (closed Sunday)" },
                  { icon: Phone, label: "Phone", value: "(309) 846-1070" },
                  { icon: DollarSign, label: "Cost", value: "Free for residential drop-off" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <span className="font-semibold text-foreground">{label}:</span>{" "}
                      <span className="text-muted-foreground">{value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-bold text-primary mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  What we accept
                </h3>
                <ul className="text-muted-foreground space-y-1 text-sm">
                  {[
                    "Innerspring mattresses",
                    "Memory foam mattresses",
                    "Hybrid mattresses",
                    "Box springs and foundations",
                    "Adjustable bases",
                    "All standard sizes (twin through California king)",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-bold text-primary mb-3 flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-500" />
                  What we can't accept
                </h3>
                <ul className="text-muted-foreground space-y-1 text-sm">
                  {[
                    "Soiled or heavily stained mattresses",
                    "Bed-bug infested items",
                    "Wet or water-damaged mattresses",
                    "Heavily damaged frames missing structural components",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Pickup Service */}
        <section data-testid="section-bloomington-2">
          <SectionHeader title="Don't Want to Haul It? We'll Come Get It." />
          <div className="grid md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                In-home mattress pickup in Bloomington is $40 flat rate — one of the most affordable rates in Central Illinois. We serve every Bloomington zip code (61701, 61704, 61705) and cover a 25-mile radius around our Caroline Street facility, which means we reach neighborhoods most haulers skip.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We pick up across Downtown Bloomington, the East Side, West Side, South Hill, Founders' Grove, Eagle Crest, Fox Creek, Tipton Trails, and the areas around Miller Park, Constitution Trail, and Illinois Wesleyan.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-primary mb-4">How it works</h3>
              <ol className="space-y-4">
                {[
                  { step: 1, text: "Book a time window online or call (309) 846-1070" },
                  { step: 2, text: "Leave your mattress accessible — curbside, garage, or inside, your choice" },
                  { step: 3, text: "Our crew arrives in the window, no ringing around required" },
                  { step: 4, text: "You get a confirmation text when pickup is complete" },
                ].map(({ step, text }) => (
                  <li key={step} className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {step}
                    </div>
                    <p className="text-muted-foreground pt-1">{text}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-6">
                <Link href="/schedule-pickup">
                  <Button variant="outline" className="gap-2" data-testid="button-bloomington-book-pickup">
                    Book a Pickup
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3 — Why a Bloomington Nonprofit */}
        <section data-testid="section-bloomington-3">
          <SectionHeader title="Why Choose a Bloomington Nonprofit?" />
          <div className="max-w-3xl space-y-5">
            <p className="text-lg text-muted-foreground leading-relaxed">
              Most mattress haulers charge $75 to $150 and send everything to a landfill. Kernovate is different: we're a 501(c)(3) public charity (EIN 41-2681068) headquartered right here in Bloomington. Every dollar you spend on pickup and every mattress that comes through our doors stays local — funding our recycling operation and the BEDS Program that delivers free beds to Bloomington families through our partner agency network.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Your pickup fee is not tax-deductible, but mattress donations and monetary contributions to Kernovate are. Ask for a receipt at drop-off.
            </p>
            <blockquote className="border-l-4 border-accent pl-6 py-2 my-6">
              <p className="text-muted-foreground italic leading-relaxed">
                "Founded November 2025, Kernovate grew out of more than a decade of informal mattress donation work at Bloomington's Kern Mattress Outlet. Formalizing as a nonprofit let us scale the program, accept grant funding, and partner with social service agencies across McLean County."
              </p>
            </blockquote>
          </div>
        </section>

        {/* Section 4 — Recycling Process + ImpactTicker */}
        <section data-testid="section-bloomington-4">
          <SectionHeader title="What Happens to Your Mattress After Drop-Off" />
          <div className="space-y-8">
            <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
              A standard queen mattress weighs roughly 60 pounds and takes up about 23 cubic feet of landfill space. Worse, landfilled mattresses don't compress — they create voids that damage heavy equipment and slow site operations. We deconstruct every mattress that comes through our facility and route the components to recycling partners:
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Steel springs & coils", dest: "Scrap metal recyclers (remelted into new steel)", color: "bg-slate-100 border-slate-200" },
                { label: "Polyurethane foam", dest: "Carpet padding manufacturers", color: "bg-amber-50 border-amber-100" },
                { label: "Cotton & fiber batting", dest: "Industrial felt and insulation", color: "bg-green-50 border-green-100" },
                { label: "Wood frames", dest: "Mulch, biomass fuel, or composted", color: "bg-orange-50 border-orange-100" },
              ].map(({ label, dest, color }) => (
                <Card key={label} className={`p-5 border ${color}`}>
                  <p className="font-bold text-primary text-sm mb-1">{label}</p>
                  <p className="text-muted-foreground text-sm">→ {dest}</p>
                </Card>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Every mattress that comes through our Caroline Street doors gets tracked. Here's what our Bloomington operation has accomplished since opening in November 2025:
              </p>
              <ImpactTicker />
            </div>
          </div>
        </section>

        {/* Section 5 — BEDS Program */}
        <section data-testid="section-bloomington-5">
          <SectionHeader title="Need a Bed? Start With a Case Manager." />
          <div className="max-w-3xl space-y-5">
            <p className="text-lg text-muted-foreground leading-relaxed">
              Kernovate's BEDS Program delivers free beds to families experiencing housing insecurity across McLean County — but we don't take bed requests directly from individuals. We work through the existing network of social service agencies and case managers that already serve our community. This ensures every family gets full support, not just a mattress.
            </p>

            <div className="space-y-4">
              {[
                {
                  title: "Already working with a case manager, social worker, or shelter staff?",
                  body: "Ask them about a BEDS referral. They can contact us directly at (309) 846-1070 or info@kernovate.com.",
                },
                {
                  title: "Not connected to an agency yet?",
                  body: "Call 2-1-1 — it's the United Way's free information and referral line, staffed 24/7. They'll match you with the right local organization for your situation: emergency shelter, family services, domestic violence support, veteran assistance, or aging services.",
                },
                {
                  title: "Prefer to research on your own?",
                  body: "The McLean County Continuum of Care coordinates housing and homelessness services across the county. Kernovate is a CoC member and works with CoC-affiliated agencies to place beds where they're needed most.",
                },
              ].map(({ title, body }) => (
                <div key={title} className="bg-card border border-border rounded-2xl p-5">
                  <h3 className="font-semibold text-primary mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
                </div>
              ))}
            </div>

            <div className="bg-accent/10 border border-accent rounded-2xl p-5 mt-2">
              <h3 className="font-bold text-primary mb-2">Why we work this way</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                A bed is usually just one piece of what a family needs. A caseworker can verify eligibility, coordinate delivery, and connect families to food assistance, utility help, housing navigation, mental health services, and other programs they may qualify for. Routing through an agency means every BEDS delivery is part of a larger support plan — not an isolated drop-off.
              </p>
            </div>

            <div className="pt-2">
              <Link href="/beds">
                <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer" data-testid="link-bloomington-beds">
                  Learn more about the BEDS Program
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section data-testid="section-bloomington-faq">
          <SectionHeader title="Frequently Asked Questions" />
          <Accordion type="single" collapsible className="max-w-3xl">
            {faqItems.map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i + 1}`}>
                <AccordionTrigger className="text-left font-semibold text-primary">
                  <h3>{q}</h3>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  <p>{a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Related Pages */}
        <section data-testid="section-bloomington-related">
          <SectionHeader title="Related Pages" />
          <div className="flex flex-col sm:flex-row gap-6">
            <Link href="/recycling" data-testid="link-bloomington-related-1">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Recycle className="w-4 h-4" />
                Recycling Process and Pricing
              </span>
            </Link>
            <Link href="/schedule-pickup" data-testid="link-bloomington-related-2">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Truck className="w-4 h-4" />
                Schedule a Pickup
              </span>
            </Link>
            <Link href="/beds" data-testid="link-bloomington-related-3">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Heart className="w-4 h-4" />
                About the BEDS Program
              </span>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
