import { SectionHeader } from "@/components/SectionHeader";
import { motion } from "framer-motion";

export default function About() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="bg-primary text-white py-12 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 className="font-display font-bold text-2xl md:text-4xl lg:text-6xl mb-6 md:mb-8">About Us</h1>
            <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-light">
              We are a community of problem solvers, environmentalists, and neighbors committed to building a better future for McLean County.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <section>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-primary mb-4">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Kernovate exists to divert usable materials from landfills and redirect them to community members in need. By focusing on mattresses—a bulky, problematic waste stream—we solve an environmental problem and a social one simultaneously.
              </p>
            </section>

            <section>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-primary mb-4">Our Story</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                It started with a simple observation: perfectly good mattresses were being thrown away while families just miles away were sleeping on the floor.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Founder Kerry Kern saw an opportunity to bridge this gap. What began as a small project in a garage has grown into a full-scale recycling and donation operation, partnering with local agencies, waste management facilities, and community organizations.
              </p>
            </section>

            <section>
              <h2 className="font-display font-bold text-2xl md:text-3xl text-primary mb-4">Leadership</h2>
              <div className="space-y-4">
                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex gap-6 items-start" data-testid="card-member-daniel">
                  <div className="w-20 h-20 bg-secondary rounded-full flex-shrink-0 overflow-hidden">
                    <div className="w-full h-full bg-accent/30 flex items-center justify-center text-primary font-bold text-2xl">DK</div>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-primary">Daniel Kern</h3>
                    <p className="text-accent font-medium mb-3">Executive Director</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Daniel brings dedication and a shared vision for community impact to the Kernovate board, helping guide the organization's mission of diverting waste and serving families in need across McLean County.
                    </p>
                  </div>
                </div>

                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex gap-6 items-start" data-testid="card-member-kerry">
                  <div className="w-20 h-20 bg-secondary rounded-full flex-shrink-0 overflow-hidden">
                    <div className="w-full h-full bg-accent/30 flex items-center justify-center text-primary font-bold text-2xl">KK</div>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-primary">Kerry Kern</h3>
                    <p className="text-accent font-medium mb-3">Treasurer</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      With over 20 years of experience in community organizing and logistics, Kerry manages Kernovate's financial operations with passion and a hands-on approach. He believes that every item has value and every person deserves dignity.
                    </p>
                  </div>
                </div>

                <div className="bg-card p-6 rounded-2xl border border-border shadow-sm flex gap-6 items-start" data-testid="card-member-emily">
                  <div className="w-20 h-20 bg-secondary rounded-full flex-shrink-0 overflow-hidden">
                    <div className="w-full h-full bg-accent/30 flex items-center justify-center text-primary font-bold text-2xl">EB</div>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-primary">Emily Borst</h3>
                    <p className="text-accent font-medium mb-3">Secretary</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Emily is a committed advocate for sustainable community solutions, contributing her expertise to help Kernovate grow its recycling operations and expand the BEDS program to reach more families.
                    </p>
                  </div>
                </div>

                <div className="bg-card p-6 rounded-2xl border border-border border-dashed shadow-sm flex gap-6 items-start" data-testid="card-member-open-1">
                  <div className="w-20 h-20 bg-muted rounded-full flex-shrink-0 overflow-hidden">
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground font-bold text-2xl">?</div>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-muted-foreground">Open Position</h3>
                    <p className="text-accent font-medium mb-3">Board Member</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      We are seeking a dedicated community member to join our board. If you are passionate about sustainability and helping families in McLean County, <a href="/contact" className="text-primary underline" data-testid="link-open-board-contact-1">reach out to us</a>.
                    </p>
                  </div>
                </div>

                <div className="bg-card p-6 rounded-2xl border border-border border-dashed shadow-sm flex gap-6 items-start" data-testid="card-member-open-2">
                  <div className="w-20 h-20 bg-muted rounded-full flex-shrink-0 overflow-hidden">
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground font-bold text-2xl">?</div>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-muted-foreground">Open Position</h3>
                    <p className="text-accent font-medium mb-3">Board Member</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      We are seeking a dedicated community member to join our board. If you are passionate about sustainability and helping families in McLean County, <a href="/contact" className="text-primary underline" data-testid="link-open-board-contact-2">reach out to us</a>.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-24">
              {/* team photo */}
              <img 
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&q=80" 
                alt="Kernovate Team" 
                className="rounded-3xl shadow-xl mb-8 w-full object-cover aspect-[4/5]"
              />
              <div className="bg-primary text-white p-8 rounded-3xl">
                <h3 className="font-display font-bold text-2xl mb-4 text-accent">Join Our Team</h3>
                <p className="mb-6 opacity-90">
                  We are always looking for volunteers and partners. Together, we can do more.
                </p>
                <a href="/contact" className="inline-block bg-white text-primary font-bold py-3 px-6 rounded-xl hover:bg-accent transition-colors">
                  Get Involved
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
