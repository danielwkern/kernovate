import { motion } from "framer-motion";

export default function PrivacyPolicy() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-background"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="font-display text-2xl md:text-4xl font-bold text-primary mb-2" data-testid="text-privacy-title">
          Privacy Policy
        </h1>
        <p className="text-muted-foreground mb-8">Effective Date: March 11, 2026</p>

        <div className="prose prose-slate max-w-none space-y-6">
          <section>
            <h2 className="font-display text-xl font-semibold text-primary mt-8 mb-3">What We Collect and Why</h2>
            <p className="text-foreground/80 leading-relaxed">
              Kernovate is a 501(c)(3) nonprofit based in McLean County, Illinois. When you use our website to schedule a mattress recycling pickup or submit a BEDS (Beds Emergency Delivery Service) referral, we collect personal information necessary to fulfill your request. This may include your name, email address, phone number, mailing address, and payment details. For BEDS referrals, partner agencies may also provide the client's name, phone number, household type, and delivery address. We collect this information solely to coordinate pickups, deliveries, and follow-up communications — we do not sell, rent, or share your personal data with third parties for marketing purposes.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-primary mt-8 mb-3">How We Protect Your Data</h2>
            <p className="text-foreground/80 leading-relaxed">
              All payment processing is handled securely through Stripe, a PCI-DSS Level 1 certified payment processor. Kernovate does not store your credit card or bank account numbers on our servers. Our website uses HTTPS encryption for all data in transit, and personal records are stored in a secured database with access restricted to authorized Kernovate staff only. We retain your information only as long as needed to provide our services, fulfill legal obligations, or resolve disputes. If you would like your personal data deleted from our system, you may contact us at{" "}
              <a href="mailto:info@kernovate.com" className="text-accent hover:underline">info@kernovate.com</a>.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-primary mt-8 mb-3">Your Rights Under Illinois Law</h2>
            <p className="text-foreground/80 leading-relaxed">
              Illinois residents have rights under state consumer privacy laws regarding how their personal information is collected and used. You have the right to know what personal data we hold about you, to request corrections, and to request deletion of your data. Kernovate does not use biometric identifiers or information subject to the Illinois Biometric Information Privacy Act (BIPA). To exercise any of these rights, or if you have questions about this policy, please email us at{" "}
              <a href="mailto:info@kernovate.com" className="text-accent hover:underline">info@kernovate.com</a>{" "}
              or write to us at Kernovate, McLean County, IL. We will respond to all requests within 30 days.
            </p>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
