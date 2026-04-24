import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, MapPin, Recycle, Truck, Heart, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/SectionHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Kernovate Inc.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "107 Caroline St",
    "addressLocality": "Bloomington",
    "addressRegion": "IL",
    "postalCode": "61701",
    "addressCountry": "US"
  },
  "telephone": "+1-309-846-1070",
  "url": "https://kernovate.com/mclean-county",
  "areaServed": "TODO: city or county name"
};

export default function McLeanCounty() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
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
              TODO: H1 headline
            </h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light mb-8">
              TODO: intro paragraph (2-3 sentences)
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/schedule-pickup">
                <Button
                  size="lg"
                  className="bg-accent text-primary hover:bg-accent/90 font-bold gap-2"
                  data-testid="button-mclean-primary-cta"
                >
                  TODO: primary CTA
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/about" data-testid="link-mclean-secondary-cta">
                <span className="inline-flex items-center gap-2 text-white/80 hover:text-white underline underline-offset-4 transition-colors cursor-pointer font-medium">
                  TODO: secondary CTA
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">

        {/* Section 1 */}
        <section data-testid="section-mclean-1">
          <SectionHeader title="TODO: section heading 1" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* Section 2 */}
        <section data-testid="section-mclean-2">
          <SectionHeader title="TODO: section heading 2" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* Section 3 */}
        <section data-testid="section-mclean-3">
          <SectionHeader title="TODO: section heading 3" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* Section 4 */}
        <section data-testid="section-mclean-4">
          <SectionHeader title="TODO: section heading 4" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* Section 5 */}
        <section data-testid="section-mclean-5">
          <SectionHeader title="TODO: section heading 5" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* Section 6 */}
        <section data-testid="section-mclean-6">
          <SectionHeader title="TODO: section heading 6" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* FAQ */}
        <section data-testid="section-mclean-faq">
          <SectionHeader title="Frequently Asked Questions" />
          <Accordion type="single" collapsible className="max-w-3xl">
            {[1, 2, 3, 4, 5].map((n) => (
              <AccordionItem key={n} value={`faq-${n}`}>
                <AccordionTrigger className="text-left font-semibold text-primary">
                  <h3>TODO: question {n}</h3>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  <p>TODO: answer {n}</p>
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
                TODO: related link 1
              </span>
            </Link>
            <Link href="/normal" data-testid="link-mclean-related-2">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Building2 className="w-4 h-4" />
                TODO: related link 2
              </span>
            </Link>
            <Link href="/beds" data-testid="link-mclean-related-3">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Heart className="w-4 h-4" />
                TODO: related link 3
              </span>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
