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
  "description": "501(c)(3) nonprofit mattress recycler serving the Champaign-Urbana area. Free drop-off at our Central Illinois facility. Proceeds fund free bed delivery for families in need.",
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
  "url": "https://kernovate.com/champaign",
  "areaServed": ["Champaign, IL", "Urbana, IL", "Champaign County, IL", "Central Illinois"],
  "priceRange": "$"
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Where can I recycle a mattress near Champaign, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility to Champaign-Urbana — about 50 miles north on I-57/I-74. Drop-off is free, no appointment needed."
      }
    },
    {
      "@type": "Question",
      "name": "Can U of I students use Kernovate for mattress disposal?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. University of Illinois students and Champaign-Urbana residents can drop off mattresses for free at our Bloomington facility, or contact us about pickup options. We're a responsible alternative to curb dumping during move-out season."
      }
    },
    {
      "@type": "Question",
      "name": "How do I get rid of a mattress in Champaign, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "The most responsible option is to recycle it. Drive it to Kernovate at 107 Caroline St, Bloomington, IL (free drop-off), or contact us about pickup availability in the Champaign area."
      }
    }
  ]
};

export default function Champaign() {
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
              <span className="font-medium">Serving Champaign-Urbana, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              Mattress Recycling Near Champaign-Urbana, IL
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate is Central Illinois's nonprofit mattress recycler. Champaign-Urbana residents and University of Illinois students can drop off mattresses for free at our Bloomington facility — about 50 miles on I-74 — or contact us about pickup options. Nothing we collect goes to the landfill.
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
          <SectionHeader title="Free Drop-Off — 50 Miles from Champaign on I-74" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Kernovate at 107 Caroline St, Bloomington is the nearest dedicated mattress recycling facility to Champaign-Urbana. Drop-off is always free — no appointment, no fee, just show up during business hours and we'll unload with you.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                U of I students moving out of campus housing or off-campus apartments can bring mattresses directly to us rather than leaving them on the curb. We handle high-volume periods like May and August move-outs regularly.
              </p>
              <Link href="/schedule-pickup">
                <Button className="mt-4 gap-2">Schedule or Inquire <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="bg-primary/5 rounded-2xl p-6 space-y-3">
              <h3 className="font-semibold text-lg text-primary">What We Accept</h3>
              {["Twin, full, queen, and king mattresses", "Box springs of all sizes", "Memory foam and hybrid mattresses", "Futon mattresses", "Dorm and student mattresses"].map((item) => (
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
              { icon: Recycle, title: "90% Recoverable", body: "Steel, foam, fiber, and wood — all recyclable. Kernovate separates every component so nothing ends up in the landfill." },
              { icon: Truck, title: "Only Dedicated Recycler in the Region", body: "Kernovate is the only facility in Central Illinois built specifically for mattress deconstruction and recycling." },
              { icon: Heart, title: "Funds Free Beds", body: "Your drop-off or pickup helps fund the BEDS Program, delivering free beds to families in McLean County who need them most." },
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
              { q: "Where can I recycle a mattress near Champaign, IL?", a: "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility to Champaign-Urbana — about 50 miles north on I-57/I-74. Drop-off is free, no appointment needed." },
              { q: "Can U of I students use Kernovate for mattress disposal?", a: "Yes. University of Illinois students and Champaign-Urbana residents can drop off mattresses for free at our Bloomington facility, or contact us about pickup options. We're a responsible alternative to curb dumping during move-out season." },
              { q: "How do I get rid of a mattress in Champaign, IL?", a: "The most responsible option is to recycle it. Drive it to Kernovate at 107 Caroline St, Bloomington, IL (free drop-off), or contact us about pickup availability in the Champaign area." },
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
            <Link href="/normal"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><MapPin className="w-4 h-4" />Normal, IL</span></Link>
            <Link href="/schedule-pickup"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><Truck className="w-4 h-4" />Schedule a Pickup</span></Link>
          </div>
        </section>

      </div>
    </div>
  );
}
