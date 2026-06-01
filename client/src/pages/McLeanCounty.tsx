import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Recycle, Truck, Heart, Building2, CheckCircle, Clock, Phone, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/SectionHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Kernovate Inc.",
  "description": "McLean County's 501(c)(3) nonprofit mattress recycling center. Serving Bloomington, Normal, Colfax, Hudson, Lexington, and all of McLean County, IL.",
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
  "url": "https://kernovate.com/mclean-county",
  "areaServed": [
    "McLean County, IL",
    "Bloomington, IL",
    "Normal, IL",
    "Colfax, IL",
    "Hudson, IL",
    "Lexington, IL",
    "Heyworth, IL",
    "LeRoy, IL",
    "Chenoa, IL"
  ],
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
      "name": "What McLean County communities does Kernovate serve?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Kernovate serves all of McLean County, IL — including Bloomington, Normal, Colfax, Hudson, Lexington, Heyworth, LeRoy, Chenoa, and surrounding communities. Pickup is available throughout the county at a $40 flat rate."
      }
    },
    {
      "@type": "Question",
      "name": "Is there a mattress recycling drop-off in McLean County?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Our facility at 107 Caroline St, Bloomington, IL 61701 is the only dedicated mattress recycling drop-off in McLean County. Open Monday–Saturday, 9 AM–6 PM. Drop-off is free for residential customers."
      }
    },
    {
      "@type": "Question",
      "name": "How do I dispose of a mattress in McLean County?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The best option is Kernovate. You can drop off your mattress for free at 107 Caroline St, Bloomington, or schedule a $40 flat-rate pickup from anywhere in McLean County. We recycle 90%+ of every mattress — nothing goes to the landfill."
      }
    },
    {
      "@type": "Question",
      "name": "Does Kernovate do commercial mattress pickup in McLean County?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. We partner with hotels, property managers, furniture retailers, and universities across McLean County for bulk commercial mattress recycling. Contact us at info@kernovate.com to discuss a commercial arrangement."
      }
    },
    {
      "@type": "Question",
      "name": "What is the BEDS Program and who qualifies?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "BEDS (Beds Emergency Delivery Service) delivers sanitized, refurbished beds to children and families in need across McLean County through Continuum of Care partner agencies. Referrals come through social service case managers — call 2-1-1 if you need to be connected with a partner agency."
      }
    }
  ]
};

const communities = [
  "Bloomington", "Normal", "Colfax", "Hudson", "Lexington",
  "Heyworth", "LeRoy", "Chenoa", "Towanda", "Shirley",
  "Downs", "Gridley", "Pontiac (nearby)", "Carlock", "Danvers"
];

export default function McLeanCounty() {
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
              <span className="font-medium">McLean County, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              McLean County Mattress Recycling
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate is the only dedicated mattress recycling center in McLean County, IL. We serve every community in the county — from Bloomington and Normal to Lexington, Hudson, Colfax, and beyond. Drop off for free or schedule a $40 flat-rate pickup. Every mattress we collect is recycled, not landfilled.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button
                  size="lg"
                  className="bg-accent text-primary hover:bg-accent/90 font-bold gap-2"
                  data-testid="button-mclean-primary-cta"
                >
                  Schedule a Pickup
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/about" data-testid="link-mclean-secondary-cta">
                <span className="inline-flex items-center gap-2 text-white/80 hover:text-white underline underline-offset-4 transition-colors cursor-pointer font-medium">
                  About Our Mission
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">

        {/* Section 1 — Service Info */}
        <section data-testid="section-mclean-1">
          <SectionHeader title="McLean County's Only Dedicated Mattress Recycler" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Kernovate is a 501(c)(3) nonprofit founded in Bloomington specifically to solve McLean County's mattress disposal problem. We're the only facility in the county that accepts mattresses for recycling — not landfilling.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our deconstruction process recovers up to 90% of each mattress by weight: steel springs go to scrap processors, foam to foam recyclers, fiber and cotton to industrial buyers, and wood to wood recovery. Nothing is wasted.
              </p>
              <div className="space-y-3 mt-6">
                {[
                  { icon: MapPin, label: "Drop-Off", value: "107 Caroline St, Bloomington, IL 61701" },
                  { icon: Clock, label: "Hours", value: "Mon–Sat, 9 AM – 6 PM" },
                  { icon: Phone, label: "Phone", value: "(309) 846-1070" },
                  { icon: DollarSign, label: "Pickup Rate", value: "$40 flat rate — all of McLean County" },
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
            <div className="bg-primary/5 rounded-2xl p-6 space-y-3">
              <h3 className="font-semibold text-lg text-primary">Communities We Serve</h3>
              <div className="grid grid-cols-2 gap-2">
                {communities.map((c) => (
                  <div key={c} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <span className="text-muted-foreground text-sm">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Residential */}
        <section data-testid="section-mclean-2">
          <SectionHeader title="Residential Mattress Recycling" />
          <div className="max-w-3xl space-y-4">
            <p className="text-lg text-muted-foreground leading-relaxed">
              McLean County residents can bring their old mattress or box spring directly to our facility at 107 Caroline St, Bloomington — free of charge, no appointment needed. Or, for $40, we'll come to your home anywhere in the county and do the heavy lifting for you.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We accept twin, full, queen, and king mattresses, box springs, memory foam, and hybrids. If it's a mattress, we'll take it.
            </p>
            <Link href="/schedule-pickup">
              <Button className="mt-2 gap-2">
                Schedule a Pickup <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Section 3 — Commercial */}
        <section data-testid="section-mclean-3">
          <SectionHeader title="Commercial Mattress Recycling in McLean County" />
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: Building2, title: "Hotels & Motels", body: "Bulk mattress replacement projects handled efficiently. We coordinate pickup scheduling around your operations and provide documentation for recycling compliance." },
              { icon: Truck, title: "Property Managers", body: "Unit turnover cleanouts across apartment complexes and multi-family properties. One call covers your entire portfolio in McLean County." },
              { icon: Recycle, title: "Furniture Retailers", body: "White-glove mattress haul-away coordination for your delivery routes. We partner with retailers to responsibly recycle customer trade-ins." },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-primary/5 rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-primary">{title}</h3>
                <p className="text-muted-foreground text-sm">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4 — Why Recycle */}
        <section data-testid="section-mclean-4">
          <SectionHeader title="Why McLean County Needs a Mattress Recycler" />
          <div className="max-w-3xl space-y-4">
            <p className="text-lg text-muted-foreground leading-relaxed">
              McLean County generates thousands of discarded mattresses every year from residential moves, hotel replacements, and student housing turnover. Without a dedicated recycler, most end up in the landfill — where they take 80–120 years to decompose, consuming disproportionate space due to their bulk and mixed-material construction.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Kernovate was founded specifically to fill this gap. We're not a hauler that sends mattresses somewhere else — we're a hands-on deconstruction facility right here in Bloomington, recovering materials locally and reinvesting proceeds into the community through the BEDS Program.
            </p>
          </div>
        </section>

        {/* Section 5 — BEDS */}
        <section data-testid="section-mclean-5">
          <SectionHeader title="Recycling Fees Fund Free Beds for McLean County Families" />
          <div className="max-w-3xl space-y-4">
            <p className="text-lg text-muted-foreground leading-relaxed">
              Every pickup fee and drop-off donation directly funds the BEDS Program — Beds Emergency Delivery Service. We partner with Continuum of Care agencies across McLean County to identify families and children sleeping without beds, then deliver sanitized, refurbished mattresses to them at no cost.
            </p>
            <Link href="/beds">
              <Button variant="outline" className="mt-2 gap-2">
                Learn About BEDS <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Section 6 — Stats */}
        <section data-testid="section-mclean-6">
          <SectionHeader title="The Landfill Problem by the Numbers" />
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { val: "80–120 years", label: "for a mattress to decompose in a landfill" },
              { val: "90%", label: "of mattress materials are recoverable through recycling" },
              { val: "~70 lbs", label: "average mattress weight — significant landfill volume" },
            ].map(({ val, label }) => (
              <div key={val} className="bg-primary/5 rounded-2xl p-6 text-center">
                <div className="text-3xl font-bold text-primary mb-2">{val}</div>
                <div className="text-muted-foreground text-sm">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section data-testid="section-mclean-faq">
          <SectionHeader title="Frequently Asked Questions" />
          <Accordion type="single" collapsible className="max-w-3xl">
            {[
              { q: "What McLean County communities does Kernovate serve?", a: "Kernovate serves all of McLean County, IL — including Bloomington, Normal, Colfax, Hudson, Lexington, Heyworth, LeRoy, Chenoa, and surrounding communities. Pickup is available throughout the county at a $40 flat rate." },
              { q: "Is there a mattress recycling drop-off in McLean County?", a: "Yes. Our facility at 107 Caroline St, Bloomington, IL 61701 is the only dedicated mattress recycling drop-off in McLean County. Open Monday–Saturday, 9 AM–6 PM. Drop-off is free for residential customers." },
              { q: "How do I dispose of a mattress in McLean County?", a: "The best option is Kernovate. You can drop off your mattress for free at 107 Caroline St, Bloomington, or schedule a $40 flat-rate pickup from anywhere in McLean County. We recycle 90%+ of every mattress — nothing goes to the landfill." },
              { q: "Does Kernovate do commercial mattress pickup in McLean County?", a: "Yes. We partner with hotels, property managers, furniture retailers, and universities across McLean County for bulk commercial mattress recycling. Contact us at info@kernovate.com to discuss a commercial arrangement." },
              { q: "What is the BEDS Program and who qualifies?", a: "BEDS (Beds Emergency Delivery Service) delivers sanitized, refurbished beds to children and families in need across McLean County through Continuum of Care partner agencies. Referrals come through social service case managers — call 2-1-1 if you need to be connected with a partner agency." },
            ].map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left font-semibold text-primary">
                  <h3>{q}</h3>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  <p>{a}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Related Pages */}
        <section data-testid="section-mclean-related">
          <SectionHeader title="Related Pages" />
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/bloomington" data-testid="link-mclean-related-1">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <MapPin className="w-4 h-4" />
                Mattress Recycling in Bloomington
              </span>
            </Link>
            <Link href="/normal" data-testid="link-mclean-related-2">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Building2 className="w-4 h-4" />
                Mattress Recycling in Normal
              </span>
            </Link>
            <Link href="/beds" data-testid="link-mclean-related-3">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Heart className="w-4 h-4" />
                The BEDS Program
              </span>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
