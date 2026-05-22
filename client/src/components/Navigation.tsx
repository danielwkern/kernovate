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

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-primary/10">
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
            {/* Program links — dual-label industrial style */}
            {programs.map((p) => (
              <Link key={p.href} href={p.href}>
                <div
                  data-testid={`nav-${p.label.toLowerCase()}`}
                  className={`
                    relative flex flex-col items-center px-4 py-2 border transition-all duration-200 cursor-pointer
                    ${isActive(p.href)
                      ? 'border-primary bg-primary text-white'
                      : 'border-primary/20 hover:border-primary hover:bg-primary/5 text-primary'}
                  `}
                >
                  <span className="text-xs font-black tracking-[0.18em] leading-tight">{p.label}</span>
                  <span className={`text-[9px] font-bold tracking-[0.12em] leading-tight ${isActive(p.href) ? 'text-accent' : 'text-primary/50'}`}>
                    {p.sub}
                  </span>
                  {isActive(p.href) && (
                    <motion.div layoutId="nav-indicator" className="absolute -bottom-px left-0 right-0 h-0.5 bg-accent" />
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
                    text-sm font-medium px-3 py-1 transition-colors duration-200
                    ${isActive(link.href) ? 'text-primary font-bold' : 'text-muted-foreground hover:text-primary'}
                  `}
                >
                  {link.label}
                </span>
              </Link>
            ))}

            {/* Divider */}
            <div className="w-px h-8 bg-primary/15 mx-2" />

            <Link href="/donate">
              <button
                data-testid="nav-donate"
                className="flex items-center gap-2 bg-accent hover:bg-accent/90 text-primary font-bold py-2.5 px-5 transition-all hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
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
              className="inline-flex items-center justify-center p-2 text-primary hover:bg-secondary/20 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-border bg-white"
          >
            <div className="px-4 pt-4 pb-6 space-y-1">
              {/* Programs section */}
              <p className="text-[9px] font-black tracking-[0.2em] text-primary/40 px-3 pt-2 pb-1">PROGRAMS</p>
              {programs.map((p) => (
                <Link key={p.href} href={p.href}>
                  <div
                    onClick={() => setIsOpen(false)}
                    className={`
                      flex items-center justify-between px-3 py-4 border-l-4 transition-all
                      ${isActive(p.href)
                        ? 'border-accent bg-primary/5 text-primary'
                        : 'border-transparent hover:bg-gray-50 hover:border-primary/30 text-primary'}
                    `}
                  >
                    <div>
                      <div className="text-sm font-black tracking-widest">{p.label}</div>
                      <div className="text-[10px] font-bold tracking-wider text-primary/50">{p.sub}</div>
                    </div>
                    {isActive(p.href) && <div className="w-1.5 h-1.5 rounded-full bg-accent" />}
                  </div>
                </Link>
              ))}

              <div className="border-t border-border/50 my-2" />
              <p className="text-[9px] font-black tracking-[0.2em] text-primary/40 px-3 pt-1 pb-1">ORGANIZATION</p>
              {secondary.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    onClick={() => setIsOpen(false)}
                    className={`
                      block px-3 py-3 text-sm font-medium border-l-4 transition-all
                      ${isActive(link.href)
                        ? 'border-accent text-primary bg-secondary/10'
                        : 'border-transparent text-muted-foreground hover:bg-gray-50 hover:text-primary'}
                    `}
                  >
                    {link.label}
                  </div>
                </Link>
              ))}

              <div className="px-3 pt-4">
                <Link href="/donate">
                  <button onClick={() => setIsOpen(false)} className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 px-6">
                    <Heart className="w-4 h-4" />
                    <span>Support Our Mission</span>
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
