import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Recycle, Truck, Heart, Clock, Phone, DollarSign, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/SectionHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Kernovate Inc.",
  "description": "501(c)(3) nonprofit mattress recycling serving Normal, IL. Free drop-off and $40 flat-rate pickup. Proceeds fund the BEDS Program delivering free beds to families in need.",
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
  "url": "https://kernovate.com/normal",
  "areaServed": ["Normal, IL", "Bloomington-Normal, IL", "McLean County, IL"],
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
      "name": "Do you pick up mattresses in Normal, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Kernovate offers $40 flat-rate mattress pickup throughout Normal, IL — including ISU campus housing, apartments on Veterans Parkway, and residential neighborhoods. Schedule online and we'll come to you."
      }
    },
    {
      "@type": "Question",
      "name": "Where do Normal residents drop off a mattress?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Our facility is at 107 Caroline St, Bloomington, IL 61701 — about 10 minutes from downtown Normal. Open Monday through Saturday, 9 AM to 6 PM. Drop-off is free, no appointment needed."
      }
    },
    {
      "@type": "Question",
      "name": "Can ISU students use Kernovate for mattress disposal?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Absolutely. Illinois State University students moving out of dorms or off-campus housing can drop off mattresses for free at our Bloomington facility, or schedule a pickup. We're a great alternative to leaving mattresses on the curb during move-out season."
      }
    },
    {
      "@type": "Question",
      "name": "How much does mattress pickup cost in Normal?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "$40 flat rate per pickup, which covers one or two units at the same address. We serve all of Normal including ISU, Uptown, and surrounding neighborhoods."
      }
    },
    {
      "@type": "Question",
      "name": "What happens to mattresses after Kernovate picks them up?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "We deconstruct every mattress by hand at our Bloomington facility, separating the steel, foam, fiber, and wood for recycling. Units in good condition are sanitized and delivered to families in need through our BEDS Program. Nothing goes to the landfill."
      }
    }
  ]
};

export default function Normal() {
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
              <span className="font-medium">Normal, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              Mattress Recycling in Normal, IL
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate is a 501(c)(3) nonprofit serving Normal and the entire Bloomington-Normal metro. We pick up old mattresses for $40 flat rate and recycle every component — no landfill, ever. Proceeds fund free bed delivery to families in need through our BEDS Program.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button
                  size="lg"
                  className="bg-accent text-primary hover:bg-accent/90 font-bold gap-2"
                  data-testid="button-normal-primary-cta"
                >
                  Schedule a Pickup
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/about" data-testid="link-normal-secondary-cta">
                <span className="inline-flex items-center gap-2 text-white/80 hover:text-white underline underline-offset-4 transition-colors cursor-pointer font-medium">
                  Learn About Our Mission
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">

        {/* Section 1 — Drop-Off & Pickup */}
        <section data-testid="section-normal-1">
          <SectionHeader title="Drop-Off & Pickup for Normal Residents" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Normal residents have two easy options: drop off your mattress for free at our Bloomington facility, or schedule a $40 flat-rate in-home pickup anywhere in Normal — including ISU campus housing, apartments on Veterans Parkway, and residential neighborhoods.
              </p>
              <div className="space-y-3 mt-6">
                {[
                  { icon: MapPin, label: "Drop-Off Address", value: "107 Caroline St, Bloomington, IL 61701 (~10 min from Normal)" },
                  { icon: Clock, label: "Hours", value: "Monday – Saturday, 9 AM – 6 PM" },
                  { icon: Phone, label: "Phone", value: "(309) 846-1070" },
                  { icon: DollarSign, label: "Pickup Cost", value: "$40 flat rate throughout Normal" },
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
            <div className="bg-primary/5 rounded-2xl p-6 space-y-4">
              <h3 className="font-semibold text-lg text-primary">What We Accept</h3>
              {["Twin, full, queen, and king mattresses", "Box springs of all sizes", "Memory foam and hybrid mattresses", "Futon mattresses", "Mattresses from apartments, dorms, and houses"].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2 — ISU & Move-Out */}
        <section data-testid="section-normal-2">
          <SectionHeader title="ISU Students & Move-Out Season" />
          <div className="space-y-4 max-w-3xl">
            <p className="text-lg text-muted-foreground leading-relaxed">
              Illinois State University generates thousands of mattress disposals every May and August as students move in and out of dorms and off-campus housing. Kernovate is the responsible alternative to curbside dumping — and it's affordable.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Drop your mattress off free at our Bloomington facility, or schedule a $40 pickup directly from your dorm or apartment. We're used to navigating multi-story buildings and tight hallways — just let us know what to expect when you book.
            </p>
            <Link href="/schedule-pickup">
              <Button className="mt-4 gap-2">
                Schedule Now <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Section 3 — How It Works */}
        <section data-testid="section-normal-3">
          <SectionHeader title="How Mattress Recycling Works" />
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: Truck, title: "1. We Pick Up", body: "Schedule online and our crew comes to your Normal address. $40 flat rate, no surprise fees." },
              { icon: Recycle, title: "2. We Deconstruct", body: "Every mattress is taken apart by hand at our Bloomington facility — steel, foam, fiber, and wood all go to separate recycling streams." },
              { icon: Heart, title: "3. We Give Back", body: "Mattresses in good condition are sanitized and delivered free to families in need through our BEDS Program." },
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

        {/* Section 4 — Why Not Landfill */}
        <section data-testid="section-normal-4">
          <SectionHeader title="Why Recycling Beats the Landfill" />
          <div className="max-w-3xl space-y-4">
            <p className="text-lg text-muted-foreground leading-relaxed">
              A mattress takes 80–120 years to decompose in a landfill. The steel springs, foam layers, and fiber fill are all individually recyclable — they just need to be separated. Kernovate's deconstruction process recovers up to 90% of each unit's materials by weight, diverting them from McLean County's landfill and putting them back into productive use.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              For Normal residents, this means your old mattress becomes scrap steel, recycled foam, and recovered fiber — not a 70-pound block of waste sitting underground for a century.
            </p>
          </div>
        </section>

        {/* Section 5 — BEDS Program */}
        <section data-testid="section-normal-5">
          <SectionHeader title="Your Pickup Funds Free Beds for Families" />
          <div className="max-w-3xl space-y-4">
            <p className="text-lg text-muted-foreground leading-relaxed">
              Every pickup fee and drop-off donation helps fund the Kernovate BEDS Program — Beds Emergency Delivery Service. Through Continuum of Care partner agencies across McLean County, we deliver sanitized, refurbished beds to children and adults who would otherwise sleep on the floor.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              When you schedule a mattress pickup in Normal, you're not just solving a disposal problem — you're helping a family in your community get a good night's sleep.
            </p>
            <Link href="/beds">
              <Button variant="outline" className="mt-4 gap-2">
                Learn About the BEDS Program <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section data-testid="section-normal-faq">
          <SectionHeader title="Frequently Asked Questions" />
          <Accordion type="single" collapsible className="max-w-3xl">
            {[
              { q: "Do you pick up mattresses in Normal, IL?", a: "Yes. Kernovate offers $40 flat-rate mattress pickup throughout Normal, IL — including ISU campus housing, apartments on Veterans Parkway, and residential neighborhoods. Schedule online and we'll come to you." },
              { q: "Where do Normal residents drop off a mattress?", a: "Our facility is at 107 Caroline St, Bloomington, IL 61701 — about 10 minutes from downtown Normal. Open Monday through Saturday, 9 AM to 6 PM. Drop-off is free, no appointment needed." },
              { q: "Can ISU students use Kernovate for mattress disposal?", a: "Absolutely. Illinois State University students moving out of dorms or off-campus housing can drop off mattresses for free at our Bloomington facility, or schedule a pickup. We're a great alternative to leaving mattresses on the curb during move-out season." },
              { q: "How much does mattress pickup cost in Normal?", a: "$40 flat rate per pickup, which covers one or two units at the same address. We serve all of Normal including ISU, Uptown, and surrounding neighborhoods." },
              { q: "What happens to mattresses after Kernovate picks them up?", a: "We deconstruct every mattress by hand at our Bloomington facility, separating the steel, foam, fiber, and wood for recycling. Units in good condition are sanitized and delivered to families in need through our BEDS Program. Nothing goes to the landfill." },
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
        <section data-testid="section-normal-related">
          <SectionHeader title="Related Pages" />
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/bloomington" data-testid="link-normal-related-1">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <MapPin className="w-4 h-4" />
                Mattress Recycling in Bloomington
              </span>
            </Link>
            <Link href="/beds" data-testid="link-normal-related-2">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Heart className="w-4 h-4" />
                The BEDS Program
              </span>
            </Link>
            <Link href="/schedule-pickup" data-testid="link-normal-related-3">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Truck className="w-4 h-4" />
                Schedule a Pickup
              </span>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
