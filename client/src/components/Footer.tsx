import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Mail, Clock, MapPin, Phone, Truck, Heart, Building2 } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface-card text-white border-t border-white/08">

      {/* ── CONVERSION STRIP ────────────────────────────────────────────── */}
      <div className="border-b border-white/08 bg-[#030d16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-mono text-white/30 uppercase tracking-widest mb-1">
                Serving McLean County &amp; Central Illinois
              </p>
              <p className="text-lg font-black text-white uppercase tracking-tight">
                Ready to divert, deliver, or partner?
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/schedule-pickup">
                <button
                  data-testid="footer-button-schedule"
                  className="inline-flex items-center gap-2 bg-springs hover:bg-springs/85 text-white font-black py-3 px-6 transition-all text-sm tracking-wide uppercase"
                >
                  <Truck className="w-4 h-4" />
                  Schedule Pickup
                </button>
              </Link>
              <Link href="/referral-portal">
                <button className="inline-flex items-center gap-2 border border-white/15 hover:border-white/35 text-white/65 hover:text-white font-bold py-3 px-6 transition-all text-sm tracking-wide uppercase">
                  Request Beds
                </button>
              </Link>
              <Link href="/donate">
                <button className="inline-flex items-center gap-2 bg-action hover:bg-action/90 text-surface-base font-black py-3 px-6 transition-all text-sm tracking-wide uppercase">
                  <Heart className="w-4 h-4" />
                  Donate
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN FOOTER GRID ────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-10 mb-12">

          {/* brand column — wider */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <img src="/favicon.png" alt="Kernovate emblem" className="h-10 w-10 object-contain" />
              <span className="text-2xl font-bold tracking-[0.22em] uppercase text-gold-pale" style={{ fontFamily: "'DM Sans', sans-serif" }}>KERNOVATE</span>
            </div>
            <p className="text-base text-white/45 max-w-sm leading-relaxed mb-5">
              A 501(c)(3) nonprofit operating McLean County's circular mattress recovery infrastructure — SPRINGS, BEDS, and WORKS.
            </p>
            {/* legal / trust signals */}
            <div className="space-y-1 mb-5">
              <p className="text-xs font-mono text-white/25">EIN: 41-2681068</p>
              <p className="text-xs font-mono text-white/25">501(c)(3) Nonprofit Organization</p>
              <p className="text-xs font-mono text-white/25">Bloomington, Illinois — Est. 2025</p>
            </div>
            <div className="flex space-x-3">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-8 h-8 border border-white/12 hover:border-white/30 flex items-center justify-center text-white/35 hover:text-white transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* programs */}
          <div>
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest mb-5">Programs</p>
            <ul className="space-y-3">
              <li>
                <Link href="/recycling" className="group flex flex-col">
                  <span className="text-sm font-bold text-white/65 hover:text-white uppercase tracking-wide transition-colors">SPRINGS</span>
                  <span className="text-xs font-mono text-white/30 group-hover:text-white/45 transition-colors">Landfill Diversion</span>
                </Link>
              </li>
              <li>
                <Link href="/beds" className="group flex flex-col">
                  <span className="text-sm font-bold text-white/65 hover:text-white uppercase tracking-wide transition-colors">BEDS</span>
                  <span className="text-xs font-mono text-white/30 group-hover:text-white/45 transition-colors">Emergency Logistics</span>
                </Link>
              </li>
              <li>
                <Link href="/works" className="group flex flex-col">
                  <span className="text-sm font-bold text-white/65 hover:text-white uppercase tracking-wide transition-colors">WORKS</span>
                  <span className="text-xs font-mono text-white/30 group-hover:text-white/45 transition-colors">Workforce Pathways</span>
                </Link>
              </li>
              <li>
                <Link href="/services/commercial" className="group flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-white/35" />
                  <span className="text-sm font-bold text-white/55 hover:text-white uppercase tracking-wide transition-colors">Commercial</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* organization */}
          <div>
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest mb-5">Organization</p>
            <ul className="space-y-3">
              {[
                { href: "/about", label: "About Us" },
                { href: "/news", label: "News & Media" },
                { href: "/donate", label: "Donate" },
                { href: "/contact", label: "Contact" },
                { href: "/privacy", label: "Privacy Policy" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/45 hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div>
            <p className="text-[13px] font-mono text-white/35 uppercase tracking-widest mb-5">Contact</p>
            <ul className="space-y-4">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
                <a href="tel:3098461070" className="text-sm text-white/60 hover:text-white transition-colors font-mono">
                  (309) 846-1070
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
                <a href="mailto:info@kernovate.com" className="text-sm text-white/50 hover:text-white transition-colors font-mono">
                  info@kernovate.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-white/30 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-white/40 font-mono leading-snug">Mon–Sat<br />9:00 AM – 6:00 PM</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-white/30 flex-shrink-0 mt-0.5" />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=107+Caroline+St,+Bloomington,+IL+61701"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-white/40 hover:text-white transition-colors font-mono leading-snug"
                >
                  107 Caroline St<br />Bloomington, IL 61701
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* bottom bar */}
        <div className="border-t border-white/06 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-white/20 font-mono">
            © {currentYear} Kernovate Inc. — 501(c)(3) Nonprofit — EIN: 41-2681068 — McLean County, Illinois
          </p>
          <div className="flex gap-5">
            <Link href="/privacy">
              <span className="text-xs text-white/20 hover:text-white uppercase tracking-wider transition-colors font-mono">Privacy</span>
            </Link>
            <Link href="/admin">
              <span className="text-xs text-white/20 hover:text-white uppercase tracking-wider transition-colors font-mono">Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
