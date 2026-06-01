import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Recycle, Truck, Heart, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/SectionHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Kernovate Inc.",
  "description": "501(c)(3) nonprofit mattress recycler serving the greater Peoria, IL area. $40 flat-rate pickup and free drop-off at our Central Illinois facility.",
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
  "url": "https://kernovate.com/peoria",
  "areaServed": ["Peoria, IL", "Peoria County, IL", "Central Illinois"],
  "priceRange": "$"
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Does Kernovate pick up mattresses in Peoria, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Kernovate offers mattress pickup in the greater Peoria area. We're based in Bloomington, IL — about 40 miles from Peoria — and serve Central Illinois. Call (309) 846-1070 to confirm availability and pricing for your address."
      }
    },
    {
      "@type": "Question",
      "name": "Where can I recycle a mattress near Peoria, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility in Central Illinois. Drop-off is free. We're about 40 miles from Peoria on I-74."
      }
    },
    {
      "@type": "Question",
      "name": "How much does mattress disposal cost near Peoria?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Drop-off at our Bloomington facility is free. Pickup pricing for areas outside our standard service zone — contact us at (309) 846-1070 for a quote."
      }
    }
  ]
};

export default function Peoria() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* Hero */}
      <div className="bg-primary text-white py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <div className="flex items-center gap-2 text-accent mb-4">
              <MapPin className="w-5 h-5" />
              <span className="font-medium">Serving Peoria, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              Mattress Recycling Near Peoria, IL
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate is Central Illinois's nonprofit mattress recycler. We serve the greater Peoria area with mattress pickup and accept free drop-offs at our facility in Bloomington — about 40 miles south on I-74. Every mattress we collect is recycled, not landfilled.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button size="lg" className="bg-accent text-primary hover:bg-accent/90 font-bold gap-2">
                  Schedule a Pickup <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="tel:+13098461070" className="inline-flex items-center gap-2 text-white/80 hover:text-white underline underline-offset-4 font-medium">
                Call (309) 846-1070
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">

        <section>
          <SectionHeader title="Free Drop-Off — 40 Miles from Peoria on I-74" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Our facility at 107 Caroline St, Bloomington, IL is the nearest dedicated mattress recycling center to Peoria. Drop-off is free for any residential customer — no appointment needed, just pull up and unload. We're open Monday through Saturday, 9 AM to 6 PM.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                For Peoria residents, the drive is about 40 minutes on I-74 East. If you'd rather not haul it yourself, contact us about pickup availability in your area.
              </p>
              <Link href="/schedule-pickup">
                <Button className="mt-4 gap-2">Schedule or Inquire <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="bg-primary/5 rounded-2xl p-6 space-y-3">
              <h3 className="font-semibold text-lg text-primary">What We Accept</h3>
              {["Twin, full, queen, and king mattresses", "Box springs of all sizes", "Memory foam and hybrid mattresses", "Futon mattresses", "Commercial bulk mattresses"].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <SectionHeader title="Why Recycle Instead of Landfill?" />
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: Recycle, title: "90% Recoverable", body: "Steel springs, foam, fiber, and wood are all recyclable. Kernovate separates each component so nothing goes to waste." },
              { icon: Truck, title: "Central Illinois's Only Recycler", body: "We're the only dedicated mattress deconstruction facility in the region. Your mattress doesn't just get hauled away — it gets taken apart and recycled here." },
              { icon: Heart, title: "Funds Free Beds", body: "Pickup fees and donations fund the BEDS Program, delivering free beds to families in McLean County who need them." },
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

        <section>
          <SectionHeader title="Frequently Asked Questions" />
          <Accordion type="single" collapsible className="max-w-3xl">
            {[
              { q: "Does Kernovate pick up mattresses in Peoria, IL?", a: "Yes. Kernovate offers mattress pickup in the greater Peoria area. We're based in Bloomington, IL — about 40 miles from Peoria — and serve Central Illinois. Call (309) 846-1070 to confirm availability and pricing for your address." },
              { q: "Where can I recycle a mattress near Peoria, IL?", a: "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility in Central Illinois. Drop-off is free. We're about 40 miles from Peoria on I-74." },
              { q: "How much does mattress disposal cost near Peoria?", a: "Drop-off at our Bloomington facility is free. For pickup outside our standard zone, call (309) 846-1070 for a quote." },
            ].map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left font-semibold text-primary"><h3>{q}</h3></AccordionTrigger>
                <AccordionContent className="text-muted-foreground"><p>{a}</p></AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section>
          <SectionHeader title="Related Pages" />
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/bloomington"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><MapPin className="w-4 h-4" />Bloomington, IL</span></Link>
            <Link href="/mclean-county"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><MapPin className="w-4 h-4" />McLean County</span></Link>
            <Link href="/schedule-pickup"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><Truck className="w-4 h-4" />Schedule a Pickup</span></Link>
          </div>
        </section>

      </div>
    </div>
  );
}
