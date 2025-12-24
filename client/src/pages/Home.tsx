import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Recycle, BedDouble, Heart, Play } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center bg-secondary/30 overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-12 md:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-sm border border-border mb-6">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-muted-foreground">Serving Central Illinois</span>
              </div>
              <h1 className="font-display font-bold text-5xl md:text-6xl lg:text-7xl leading-[1.1] text-primary mb-6">
                Recycle with <span className="text-accent">Purpose.</span> Give with <span className="text-accent">Heart.</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-lg">
                We divert mattresses from landfills and provide beds to families in need. Join our mission to build a more sustainable community.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/recycling">
                  <button className="group bg-primary text-white font-bold py-4 px-8 rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                    <Recycle className="w-5 h-5" />
                    <span>Recycle a Mattress</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <Link href="/beds">
                  <button className="bg-white text-primary border-2 border-primary/10 font-bold py-4 px-8 rounded-xl hover:bg-secondary/20 hover:border-primary/20 transition-all flex items-center justify-center gap-2">
                    <BedDouble className="w-5 h-5" />
                    <span>BEDS Program</span>
                  </button>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              {/* Using Unsplash image for sustainability/community theme */}
              {/* sustainability community volunteering */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
                <img 
                  src="https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&q=80" 
                  alt="Community volunteers" 
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-8">
                  <div className="text-white">
                    <p className="font-display font-bold text-2xl">Making a Difference</p>
                    <p className="opacity-90">One mattress at a time.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Founder Message Video Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader 
            title="A Message from Our Co-Founder" 
            subtitle="Hear from Kerry Kern about why this mission matters to our community."
            centered
          />

          <div className="max-w-4xl mx-auto">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black aspect-video group">
              <iframe 
                className="w-full h-full"
                src="https://www.youtube.com/embed/4Qmpm7GvKCY?si=NoAutoplay" 
                title="Message from Co-Founder Kerry Kern" 
                frameBorder="0" 
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                referrerPolicy="strict-origin-when-cross-origin" 
                allowFullScreen
              ></iframe>
            </div>
            
            <div className="mt-12 text-center">
              <div className="inline-flex flex-col items-center bg-secondary/30 rounded-2xl p-8 border border-secondary">
                <h3 className="font-display font-bold text-2xl text-primary mb-2">Know someone in need of a bed?</h3>
                <p className="text-muted-foreground mb-6 max-w-md">
                  Our BEDS program helps families get the sleep they deserve. Submit a referral today.
                </p>
                <a 
                  href="https://docs.google.com/forms/d/1Svtst7voBrIH2WgBbc3OpWuiMPF8gUdI1fic9QfEYCs/viewform" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-accent hover:bg-accent/90 text-primary font-bold py-3 px-8 rounded-full shadow-lg transition-all hover:-translate-y-1 flex items-center gap-2"
                >
                  <span>Submit a Referral</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats / Three Pillars */}
      <section className="py-24 bg-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-3 gap-12 text-center">
            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10"
            >
              <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-primary mx-auto mb-6">
                <Recycle className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-2xl mb-4">Mattress Recycling</h3>
              <p className="text-white/80 leading-relaxed mb-6">
                We accept mattresses from individuals and organizations, keeping tons of waste out of our landfills every year.
              </p>
              <Link href="/recycling" className="font-bold text-accent hover:text-white transition-colors inline-flex items-center gap-1">
                Learn How <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10"
            >
              <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-primary mx-auto mb-6">
                <BedDouble className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-2xl mb-4">BEDS Program</h3>
              <p className="text-white/80 leading-relaxed mb-6">
                We refurbish quality mattresses and deliver them to families in need, ensuring everyone has a safe place to sleep.
              </p>
              <Link href="/beds" className="font-bold text-accent hover:text-white transition-colors inline-flex items-center gap-1">
                Our Impact <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div 
              whileHover={{ y: -10 }}
              className="bg-white/5 backdrop-blur-sm p-8 rounded-2xl border border-white/10"
            >
              <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center text-primary mx-auto mb-6">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-2xl mb-4">Community Support</h3>
              <p className="text-white/80 leading-relaxed mb-6">
                Your donations power our trucks, sanitization supplies, and delivery logistics. Every dollar helps a neighbor.
              </p>
              <Link href="/donate" className="font-bold text-accent hover:text-white transition-colors inline-flex items-center gap-1">
                Support Us <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
