import { Link } from "wouter";
import { Facebook, Twitter, Instagram } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#071826] text-white border-t border-[#2F6B45]/30">

      {/* ── Brand Ledger Bar ────────────────────────────────────────────── */}
      <div className="border-b border-[#2F6B45]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <img src="/logo-below.png" alt="Kernovate" className="h-24 w-auto mb-4" />
              <p className="text-white/40 text-xs font-mono leading-relaxed max-w-sm mb-1">
                McLean County's circular mattress recovery infrastructure — SPRINGS, BEDS, WORKS.
              </p>
              <p className="text-white/25 text-[10px] font-mono">
                501(c)(3) Nonprofit Facility&nbsp;&nbsp;|&nbsp;&nbsp;EIN: 41-2681068&nbsp;&nbsp;|&nbsp;&nbsp;107 Caroline St, Bloomington, IL
              </p>
            </div>
            <div className="flex gap-2">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-8 h-8 border border-[#2F6B45]/30 hover:border-[#2F6B45] flex items-center justify-center hover:text-[#2F6B45] transition-colors duration-[220ms]"
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Three-Column Link Ledger ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">

          {/* MODULES */}
          <div>
            <p className="text-[9px] font-black tracking-[0.28em] text-[#2F6B45] uppercase font-mono mb-5">Modules:</p>
            <ul className="space-y-3">
              <li>
                <Link href="/recycling" className="group flex flex-col">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → SPRINGS Diversion
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/beds" className="group flex flex-col">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → BEDS Logistics
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/works" className="group flex flex-col">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → WORKS Pathways
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/schedule-pickup" className="group flex flex-col">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → Schedule Pickup
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* ORGANIZATION */}
          <div>
            <p className="text-[9px] font-black tracking-[0.28em] text-[#2F6B45] uppercase font-mono mb-5">Organization:</p>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="group">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → Operational Story
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/news" className="group">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → News Log / Ledger
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/contact" className="group">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → Contact &amp; Inquiries
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/donate" className="group">
                  <span className="text-[10px] font-mono text-[#D9A441]/70 group-hover:text-[#D9A441] transition-colors duration-[220ms]">
                    → Invest / Donate
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* DATA MONITORING */}
          <div>
            <p className="text-[9px] font-black tracking-[0.28em] text-[#2F6B45] uppercase font-mono mb-5">Data Monitoring:</p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-400 animate-pulse flex-shrink-0" />
                <span className="text-[10px] font-mono text-white/50">
                  System Status: <span className="text-emerald-400 font-bold">ONLINE</span>
                </span>
              </li>
              <li>
                <Link href="/services/commercial" className="group">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → Regional Contracts Pipeline
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="group">
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → Security Verification Profile
                  </span>
                </Link>
              </li>
              <li>
                <a
                  href="mailto:info@kernovate.com"
                  className="group"
                >
                  <span className="text-[10px] font-mono text-white/50 group-hover:text-white transition-colors duration-[220ms]">
                    → info@kernovate.com
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── System Signature Bar ─────────────────────────────────────────── */}
      <div className="border-t border-[#2F6B45]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[10px] text-white/25 font-mono">
            © {currentYear} Kernovate Inc. All rights reserved. — 501(c)(3) nonprofit organization.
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
