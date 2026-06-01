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
  "description": "501(c)(3) nonprofit mattress recycler serving the Springfield, IL area. Free drop-off at our Bloomington facility. Proceeds fund free bed delivery to Illinois families in need.",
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
  "url": "https://kernovate.com/springfield",
  "areaServed": ["Springfield, IL", "Sangamon County, IL", "Central Illinois"],
  "priceRange": "$"
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Where can I recycle a mattress near Springfield, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility to Springfield — about 60 miles northeast on I-55. Drop-off is free, no appointment needed."
      }
    },
    {
      "@type": "Question",
      "name": "Does Kernovate serve Springfield, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes — Springfield residents can drop off mattresses for free at our Bloomington facility, and we can discuss pickup options for the Springfield area. Call (309) 846-1070 for details."
      }
    },
    {
      "@type": "Question",
      "name": "How do I dispose of a mattress in Springfield, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Recycling is the most responsible option. Kernovate at 107 Caroline St, Bloomington accepts free mattress drop-offs from Springfield and surrounding areas. The drive is about an hour on I-55 North."
      }
    }
  ]
};

export default function Springfield() {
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
              <span className="font-medium">Serving Springfield, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              Mattress Recycling Near Springfield, IL
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate is Central Illinois's 501(c)(3) nonprofit mattress recycler. Springfield residents can drop off mattresses for free at our Bloomington facility — about 60 miles on I-55 — and keep them out of the landfill. Every mattress is deconstructed and recycled, not dumped.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button size="lg" className="bg-accent text-primary hover:bg-accent/90 font-bold gap-2">
                  Get Started <ArrowRight className="w-4 h-4" />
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
          <SectionHeader title="Free Drop-Off — 60 Miles from Springfield on I-55" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Our Bloomington facility is the closest dedicated mattress recycling center to Springfield. Drop-off is always free — just bring your mattress to 107 Caroline St during our Monday–Saturday hours and we'll help you unload.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Springfield is the state capital and one of Central Illinois's largest cities — thousands of mattresses are discarded here every year. Kernovate offers a responsible alternative to the landfill for residents and businesses across the region.
              </p>
              <Link href="/contact">
                <Button className="mt-4 gap-2">Contact Us About Pickup <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="bg-primary/5 rounded-2xl p-6 space-y-3">
              <h3 className="font-semibold text-lg text-primary">What We Accept</h3>
              {["Twin, full, queen, and king mattresses", "Box springs of all sizes", "Memory foam and hybrid mattresses", "Futon mattresses", "Commercial and hotel mattresses"].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <SectionHeader title="Why Recycle?" />
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { icon: Recycle, title: "90% of Materials Recovered", body: "Steel, foam, fiber, and wood are all separated and sent to certified recyclers. Nothing goes to waste." },
              { icon: Truck, title: "Central Illinois's Only Recycler", body: "Kernovate is the region's only facility built specifically for mattress deconstruction and recycling." },
              { icon: Heart, title: "Funds Free Beds", body: "Every drop-off helps fund the BEDS Program, which delivers free beds to Illinois families who need them." },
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
              { q: "Where can I recycle a mattress near Springfield, IL?", a: "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility to Springfield — about 60 miles northeast on I-55. Drop-off is free, no appointment needed." },
              { q: "Does Kernovate serve Springfield, IL?", a: "Yes — Springfield residents can drop off mattresses for free at our Bloomington facility, and we can discuss pickup options for the Springfield area. Call (309) 846-1070 for details." },
              { q: "How do I dispose of a mattress in Springfield, IL?", a: "Recycling is the most responsible option. Kernovate at 107 Caroline St, Bloomington accepts free mattress drop-offs from Springfield and surrounding areas. The drive is about an hour on I-55 North." },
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
            <Link href="/decatur"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><MapPin className="w-4 h-4" />Decatur, IL</span></Link>
            <Link href="/schedule-pickup"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><Truck className="w-4 h-4" />Schedule a Pickup</span></Link>
          </div>
        </section>

      </div>
    </div>
  );
}
