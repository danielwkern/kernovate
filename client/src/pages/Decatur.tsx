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
  "description": "501(c)(3) nonprofit mattress recycler serving Decatur and Macon County, IL. Free drop-off at our Bloomington facility. We recycle every mattress — nothing goes to the landfill.",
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
  "url": "https://kernovate.com/decatur",
  "areaServed": ["Decatur, IL", "Macon County, IL", "Central Illinois"],
  "priceRange": "$"
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Where can I recycle a mattress near Decatur, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility to Decatur — about 40 miles west on I-72. Drop-off is free, no appointment needed, open Monday–Saturday 9 AM–6 PM."
      }
    },
    {
      "@type": "Question",
      "name": "Does Kernovate pick up mattresses in Decatur?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Contact us at (309) 846-1070 or info@kernovate.com to inquire about pickup in the Decatur area. Drop-off at our Bloomington facility is always free."
      }
    },
    {
      "@type": "Question",
      "name": "How do I dispose of a mattress in Decatur, IL?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Recycling is the best option. Drive your mattress to Kernovate at 107 Caroline St, Bloomington, IL — free drop-off, no appointment needed. Decatur is about 40 minutes east on I-72."
      }
    }
  ]
};

export default function Decatur() {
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
              <span className="font-medium">Serving Decatur, IL</span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">
              Mattress Recycling Near Decatur, IL
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              Kernovate is Central Illinois's nonprofit mattress recycler. Decatur and Macon County residents can drop off mattresses for free at our Bloomington facility — about 40 miles west on I-72. We deconstruct and recycle every unit, so nothing ends up in the landfill.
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
          <SectionHeader title="Free Drop-Off — 40 Miles from Decatur on I-72" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Our Bloomington facility is the closest dedicated mattress recycling center to Decatur. Drop-off is always free — no appointment, no fee. Just bring your mattress to 107 Caroline St, Bloomington during our Monday–Saturday hours.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Decatur residents looking to responsibly dispose of a mattress now have a real recycling option nearby — not just the landfill or illegal dumping.
              </p>
              <Link href="/contact">
                <Button className="mt-4 gap-2">Contact Us <ArrowRight className="w-4 h-4" /></Button>
              </Link>
            </div>
            <div className="bg-primary/5 rounded-2xl p-6 space-y-3">
              <h3 className="font-semibold text-lg text-primary">What We Accept</h3>
              {["Twin, full, queen, and king mattresses", "Box springs of all sizes", "Memory foam and hybrid mattresses", "Futon mattresses", "Commercial mattresses"].map((item) => (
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
              { icon: Recycle, title: "90% Recoverable", body: "Steel springs, foam, fiber, and wood are all separated and sent to certified recyclers in Central Illinois." },
              { icon: Truck, title: "Only Facility in the Region", body: "Kernovate is the only dedicated mattress deconstruction and recycling facility in Central Illinois." },
              { icon: Heart, title: "Funds Free Beds", body: "Drop-offs help fund the BEDS Program — free bed delivery for Illinois families who need them most." },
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
              { q: "Where can I recycle a mattress near Decatur, IL?", a: "Kernovate at 107 Caroline St, Bloomington, IL 61701 is the nearest dedicated mattress recycling facility to Decatur — about 40 miles west on I-72. Drop-off is free, no appointment needed, open Monday–Saturday 9 AM–6 PM." },
              { q: "Does Kernovate pick up mattresses in Decatur?", a: "Contact us at (309) 846-1070 or info@kernovate.com to inquire about pickup in the Decatur area. Drop-off at our Bloomington facility is always free." },
              { q: "How do I dispose of a mattress in Decatur, IL?", a: "Recycling is the best option. Drive your mattress to Kernovate at 107 Caroline St, Bloomington, IL — free drop-off, no appointment needed. Decatur is about 40 minutes east on I-72." },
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
            <Link href="/springfield"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><MapPin className="w-4 h-4" />Springfield, IL</span></Link>
            <Link href="/mclean-county"><span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer"><MapPin className="w-4 h-4" />McLean County</span></Link>
          </div>
        </section>

      </div>
    </div>
  );
}
