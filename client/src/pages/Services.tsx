import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Home, Truck, Building2, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/SectionHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const serviceCards = [
  {
    icon: Home,
    title: "Residential Drop-Off",
    blurb: "TODO: card blurb",
    href: "/services/residential",
    testId: "card-service-dropoff",
  },
  {
    icon: Truck,
    title: "Residential Pickup",
    blurb: "TODO: card blurb",
    href: "/schedule-pickup",
    testId: "card-service-pickup",
  },
  {
    icon: Building2,
    title: "Commercial",
    blurb: "TODO: card blurb",
    href: "/services/commercial",
    testId: "card-service-commercial",
  },
  {
    icon: Heart,
    title: "BEDS Program",
    blurb: "TODO: card blurb",
    href: "/beds",
    testId: "card-service-beds",
  },
];

export default function Services() {
  return (
    <div className="min-h-screen bg-background pb-24">

      {/* Hero */}
      <div className="bg-primary text-white py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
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
                  data-testid="button-services-primary-cta"
                >
                  TODO: primary CTA
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/about" data-testid="link-services-secondary-cta">
                <span className="inline-flex items-center gap-2 text-white/80 hover:text-white underline underline-offset-4 transition-colors cursor-pointer font-medium">
                  TODO: secondary CTA
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">

        {/* Section 1 — 4-card grid */}
        <section data-testid="section-services-cards">
          <SectionHeader title="TODO: section heading 1" centered />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {serviceCards.map(({ icon: Icon, title, blurb, href, testId }) => (
              <Card
                key={testId}
                className="p-6 flex flex-col gap-4 hover:shadow-md transition-shadow"
                data-testid={testId}
              >
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold text-primary text-lg">{title}</h3>
                <p className="text-muted-foreground text-sm flex-1">{blurb}</p>
                <Link href={href}>
                  <span className="inline-flex items-center gap-1 text-primary hover:text-accent font-medium text-sm cursor-pointer">
                    Learn more <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {/* Section 2 */}
        <section data-testid="section-services-2">
          <SectionHeader title="TODO: section heading 2" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* Section 3 */}
        <section data-testid="section-services-3">
          <SectionHeader title="TODO: section heading 3" />
          <div className="text-muted-foreground">
            <p>TODO: section body — will be prose, lists, or cards</p>
          </div>
        </section>

        {/* FAQ */}
        <section data-testid="section-services-faq">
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
        <section data-testid="section-services-related">
          <SectionHeader title="Related Pages" />
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/services/residential" data-testid="link-services-related-1">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Home className="w-4 h-4" />
                TODO: related link 1
              </span>
            </Link>
            <Link href="/services/commercial" data-testid="link-services-related-2">
              <span className="inline-flex items-center gap-2 text-primary hover:text-accent font-medium underline underline-offset-4 cursor-pointer">
                <Building2 className="w-4 h-4" />
                TODO: related link 2
              </span>
            </Link>
            <Link href="/beds" data-testid="link-services-related-3">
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
