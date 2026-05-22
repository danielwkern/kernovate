import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const programs = [
  { href: "/recycling", label: "SPRINGS", sub: "LANDFILL DIVERSION" },
  { href: "/beds", label: "BEDS", sub: "EMERGENCY LOGISTICS" },
  { href: "/works", label: "WORKS", sub: "WORKFORCE PATHWAYS" },
];

const secondary = [
  { href: "/about", label: "About" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
];

// Mechanical easing — no cinematic drift
const MECHANICAL = [0.25, 1, 0.5, 1] as const;

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    // Hard edge — no blur, no transparency. Institutional, not SaaS.
    <nav className="sticky top-0 z-50 w-full bg-white border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-auto md:h-24 py-3 md:py-0 items-center">

          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
              <img src="/logo-side.png" alt="Kernovate" className="h-20 md:h-24 w-auto" />
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-2">
            {programs.map((p) => (
              <Link key={p.href} href={p.href}>
                <div
                  data-testid={`nav-${p.label.toLowerCase()}`}
                  className={`
                    relative flex flex-col items-center px-4 py-2 border cursor-pointer
                    transition-colors duration-[220ms]
                    ${isActive(p.href)
                      ? 'border-primary bg-primary text-white'
                      : 'border-primary/20 hover:border-primary hover:bg-primary/5 text-primary'}
                  `}
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  <span className="text-xs font-black tracking-[0.18em] leading-tight">{p.label}</span>
                  <span className={`text-[9px] font-bold tracking-[0.12em] leading-tight ${isActive(p.href) ? 'text-accent' : 'text-primary/50'}`}>
                    {p.sub}
                  </span>
                  {isActive(p.href) && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-px left-0 right-0 h-0.5 bg-accent"
                      transition={{ duration: 0.22, ease: MECHANICAL }}
                    />
                  )}
                </div>
              </Link>
            ))}

            {/* Divider */}
            <div className="w-px h-8 bg-primary/15 mx-2" />

            {/* Secondary links */}
            {secondary.map((link) => (
              <Link key={link.href} href={link.href}>
                <span
                  data-testid={`nav-${link.label.toLowerCase()}`}
                  className={`
                    text-sm font-medium px-3 py-1
                    transition-colors duration-[220ms]
                    ${isActive(link.href) ? 'text-primary font-bold' : 'text-muted-foreground hover:text-primary'}
                  `}
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  {link.label}
                </span>
              </Link>
            ))}

            {/* Divider */}
            <div className="w-px h-8 bg-primary/15 mx-2" />

            {/* Donate — structural state change, no lift or float */}
            <Link href="/donate">
              <button
                data-testid="nav-donate"
                className="
                  flex items-center gap-2 bg-accent text-primary font-bold py-2.5 px-5
                  border border-accent
                  hover:bg-accent/80 hover:border-accent/80
                  active:bg-accent/70
                  transition-colors duration-[220ms]
                "
                style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
              >
                <Heart className="w-4 h-4" />
                <span>Donate</span>
              </button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 text-primary hover:bg-primary/5 focus:outline-none transition-colors duration-[220ms]"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Menu ── institutional navigation panel, not a drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: MECHANICAL }}
            className="lg:hidden bg-[#071826] border-t border-[#2F6B45]/30"
          >
            {/* PROGRAMS panel */}
            <div className="border-b border-[#2F6B45]/20">
              <div className="px-5 pt-4 pb-1">
                <span className="text-[9px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Programs</span>
              </div>
              {programs.map((p) => (
                <Link key={p.href} href={p.href}>
                  <div
                    onClick={() => setIsOpen(false)}
                    className={`
                      flex items-center justify-between px-5 py-4
                      border-l-2 transition-colors duration-[180ms]
                      ${isActive(p.href)
                        ? 'border-[#C6A64F] bg-[#2F6B45]/10'
                        : 'border-transparent hover:border-[#2F6B45] hover:bg-[#2F6B45]/5'}
                    `}
                    style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                  >
                    <div>
                      <div className="text-xs font-black tracking-[0.2em] text-white uppercase">{p.label}</div>
                      <div className="text-[9px] font-bold tracking-wider text-[#2F6B45] uppercase">{p.sub}</div>
                    </div>
                    {isActive(p.href) && (
                      <span className="w-1 h-1 bg-[#C6A64F]" />
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {/* ORGANIZATION panel */}
            <div className="border-b border-[#2F6B45]/20">
              <div className="px-5 pt-4 pb-1">
                <span className="text-[9px] font-black tracking-[0.25em] text-[#2F6B45] uppercase">Organization</span>
              </div>
              {secondary.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    onClick={() => setIsOpen(false)}
                    className={`
                      px-5 py-3.5 text-xs font-bold tracking-widest uppercase
                      border-l-2 transition-colors duration-[180ms]
                      ${isActive(link.href)
                        ? 'border-[#C6A64F] text-white bg-[#2F6B45]/10'
                        : 'border-transparent text-white/40 hover:text-white hover:border-[#2F6B45]'}
                    `}
                    style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                  >
                    {link.label}
                  </div>
                </Link>
              ))}
            </div>

            {/* ACTION panel */}
            <div className="px-5 py-4">
              <Link href="/donate">
                <button
                  onClick={() => setIsOpen(false)}
                  className="
                    w-full flex items-center justify-center gap-2
                    bg-accent hover:bg-accent/80 active:bg-accent/70
                    text-primary font-black py-3.5 px-6
                    text-xs tracking-widest uppercase
                    transition-colors duration-[220ms]
                    border border-accent
                  "
                  style={{ transitionTimingFunction: "cubic-bezier(0.25, 1, 0.5, 1)" }}
                >
                  <Heart className="w-4 h-4" />
                  Support Our Mission
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
