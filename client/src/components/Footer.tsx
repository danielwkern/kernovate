import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Mail, Clock, MapPin } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#071826] text-white border-t border-[#2F6B45]/30 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

          {/* brand column */}
          <div className="col-span-1 md:col-span-2">
            <img src="/logo-below.png" alt="Kernovate" className="h-28 w-auto mb-5" />
            <p className="text-white/40 max-w-sm leading-relaxed mb-5 text-xs font-mono">
              McLean County's circular mattress recovery infrastructure — SPRINGS, BEDS, and WORKS.
            </p>
            <div className="flex space-x-3">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-8 h-8 border border-[#2F6B45]/30 hover:border-[#2F6B45] flex items-center justify-center hover:text-[#2F6B45] transition-colors rounded-sm"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* programs column */}
          <div>
            <p className="text-[9px] font-black tracking-[0.25em] text-[#2F6B45] uppercase mb-5">Programs</p>
            <ul className="space-y-3">
              <li>
                <Link href="/recycling" className="group flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.18em] text-white/70 hover:text-white uppercase transition-colors">SPRINGS</span>
                  <span className="text-[9px] text-white/30 group-hover:text-[#2F6B45] transition-colors tracking-widest">// LANDFILL DIVERSION</span>
                </Link>
              </li>
              <li>
                <Link href="/beds" className="group flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.18em] text-white/70 hover:text-white uppercase transition-colors">BEDS</span>
                  <span className="text-[9px] text-white/30 group-hover:text-[#2F6B45] transition-colors tracking-widest">// EMERGENCY LOGISTICS</span>
                </Link>
              </li>
              <li>
                <Link href="/works" className="group flex flex-col">
                  <span className="text-[10px] font-black tracking-[0.18em] text-white/70 hover:text-white uppercase transition-colors">WORKS</span>
                  <span className="text-[9px] text-white/30 group-hover:text-[#2F6B45] transition-colors tracking-widest">// WORKFORCE PATHWAYS</span>
                </Link>
              </li>
              <li>
                <Link href="/news" className="text-[10px] font-black tracking-[0.15em] text-white/40 hover:text-white uppercase transition-colors">
                  News
                </Link>
              </li>
            </ul>
          </div>

          {/* contact column */}
          <div>
            <p className="text-[9px] font-black tracking-[0.25em] text-[#2F6B45] uppercase mb-5">Contact</p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <Mail className="w-3 h-3 text-[#2F6B45] flex-shrink-0" />
                <a href="mailto:info@kernovate.com" className="text-xs text-white/50 hover:text-white transition-colors font-mono">
                  info@kernovate.com
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-3 h-3 text-[#2F6B45] flex-shrink-0 mt-0.5" />
                <span className="text-xs text-white/40 font-mono">Mon–Sat, 9:00 AM – 6:00 PM</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3 h-3 text-[#2F6B45] flex-shrink-0 mt-0.5" />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=107+Caroline+St,+Bloomington,+IL+61701"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-white/40 hover:text-white transition-colors font-mono"
                >
                  107 Caroline St<br />Bloomington, IL 61701
                </a>
              </li>
              <li>
                <Link href="/contact" className="text-[10px] font-black tracking-[0.15em] text-white/40 hover:text-white uppercase transition-colors">
                  Contact Form
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[10px] font-black tracking-[0.15em] text-white/40 hover:text-white uppercase transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* bottom bar */}
        <div className="border-t border-[#2F6B45]/20 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] text-white/25 font-mono">
            © {currentYear} Kernovate Inc. All rights reserved. — 501(c)(3) nonprofit organization. EIN: 41-2681068
          </p>
          <div className="flex gap-5">
            <Link href="/privacy" className="text-[10px] text-white/25 hover:text-white uppercase tracking-wider transition-colors font-mono">
              Privacy Policy
            </Link>
            <Link href="/admin" className="text-[10px] text-white/25 hover:text-white uppercase tracking-wider transition-colors font-mono">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
