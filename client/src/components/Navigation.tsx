import { Link, useLocation } from "wouter";
import { useState, useRef, useEffect } from "react";
import { Menu, X, Heart, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const programs = [
  { href: "/recycling", label: "SPRINGS", sub: "MATTRESS RECYCLING",           activeColor: "#5a9e52", activeBg: "rgba(90,158,82,0.15)" },
  { href: "/beds",      label: "BEDS",    sub: "EMERGENCY DELIVERY SERVICE",   activeColor: "#C9879A", activeBg: "rgba(201,135,154,0.15)" },
  { href: "/works",     label: "WORKS",   sub: "RE-ENTRY EMPLOYMENT",          activeColor: "#4d8fc4", activeBg: "rgba(77,143,196,0.15)" },
];

const moreLinks = [
  { href: "/services/commercial", label: "COMMERCIAL", sub: "VOLUME PICKUP" },
  { href: "/about",   label: "ABOUT",   sub: null },
  { href: "/impact",  label: "IMPACT",  sub: null },
  { href: "/news",    label: "NEWS",    sub: null },
  { href: "/contact", label: "CONTACT", sub: null },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  const moreRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location === path;
  const isMoreActive = moreLinks.some(l => isActive(l.href));

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navBg = location === "/recycling" ? "#121912"
              : location === "/beds"      ? "#1a1620"
              : location === "/works"     ? "#101520"
              : undefined;

  return (
    <nav
      className="sticky top-0 z-50 w-full border-b border-white/10 transition-all duration-500"
      style={{
        backgroundColor: scrolled
          ? navBg
            ? `${navBg}cc`
            : "rgba(10, 22, 40, 0.82)"
          : navBg ?? "var(--surface-card)",
        backdropFilter: scrolled ? "blur(20px) saturate(180%)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(20px) saturate(180%)" : "none",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-auto md:h-20 py-3 md:py-0 items-center">

          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-3 cursor-pointer">
              <img src="/favicon.png" alt="Kernovate icon" className="h-20 w-20 object-contain" />
              <span className="text-2xl font-bold tracking-[0.22em] uppercase text-gold-pale" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                KERNOVATE
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-1">

            {programs.map((p) => {
              const active = isActive(p.href);
              return (
                <Link key={p.href} href={p.href}>
                  <div
                    data-testid={`nav-${p.label.toLowerCase()}`}
                    className="relative flex flex-col items-center px-4 py-2 border transition-all duration-200 cursor-pointer"
                    style={active
                      ? { borderColor: p.activeColor, backgroundColor: p.activeBg, color: "white" }
                      : { borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.60)" }
                    }
                    onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.30)"; (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.04)"; (e.currentTarget as HTMLElement).style.color = "white"; }}}
                    onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.12)"; (e.currentTarget as HTMLElement).style.backgroundColor = ""; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.60)"; }}}
                  >
                    <span className="text-[13px] font-black tracking-[0.18em] leading-tight">{p.label}</span>
                    <span className="text-[9px] font-bold tracking-[0.12em] leading-tight" style={{ color: active ? "rgba(255,255,255,0.60)" : "rgba(255,255,255,0.30)" }}>
                      {p.sub}
                    </span>
                    {active && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute -bottom-px left-0 right-0"
                        style={{ height: "1.5px", backgroundColor: p.activeColor }}
                      />
                    )}
                  </div>
                </Link>
              );
            })}

            {/* More dropdown */}
            <div className="relative" ref={moreRef}>
              <button
                data-testid="nav-more"
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className={`
                  flex items-center gap-1 text-[13px] font-bold px-3 py-1 tracking-widest uppercase transition-colors duration-200
                  ${isMoreOpen || isMoreActive ? 'text-white' : 'text-white/40 hover:text-white/80'}
                `}
              >
                More
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isMoreOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isMoreOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full right-0 mt-2 w-52 bg-surface-card border border-white/15 shadow-2xl z-50"
                  >
                    {moreLinks.map((link, i) => (
                      <Link key={link.href} href={link.href} onClick={() => setIsMoreOpen(false)}>
                        <div
                          data-testid={`nav-more-${link.label.toLowerCase()}`}
                          className={`
                            flex flex-col px-4 py-3.5 cursor-pointer transition-colors
                            ${i < moreLinks.length - 1 ? 'border-b border-white/08' : ''}
                            ${isActive(link.href)
                              ? 'bg-springs/12 text-white'
                              : 'hover:bg-white/04 text-white/55 hover:text-white'}
                          `}
                        >
                          <span className="text-[13px] font-black tracking-[0.18em]">{link.label}</span>
                          {link.sub && (
                            <span className="text-[9px] font-bold tracking-[0.12em] text-white/25 mt-0.5">{link.sub}</span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-px h-8 bg-white/10 mx-2" />

            <Link href="/donate">
              <button
                data-testid="nav-donate"
                className="flex items-center gap-2 bg-action hover:bg-action/90 text-surface-base font-black py-2.5 px-5 transition-all text-xs tracking-widest uppercase"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Donate</span>
              </button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 text-white/60 hover:text-white focus:outline-none"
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
            className="lg:hidden border-t border-white/08 bg-surface-card"
          >
            <div className="px-4 pt-4 pb-6 space-y-1">
              <p className="text-xs font-mono text-white/30 px-3 pt-2 pb-1 uppercase tracking-widest">Programs</p>

              {programs.map((p) => (
                <Link key={p.href} href={p.href}>
                  <div
                    onClick={() => setIsOpen(false)}
                    className={`
                      flex items-center justify-between px-3 py-4 border-l-2 transition-all
                      ${isActive(p.href)
                        ? 'border-white/40 bg-white/04 text-white'
                        : 'border-transparent hover:bg-white/03 hover:border-white/20 text-white/55'}
                    `}
                  >
                    <div>
                      <div className="text-sm font-black tracking-widest text-inherit">{p.label}</div>
                      <div className="text-[10px] font-bold tracking-wider text-white/30">{p.sub}</div>
                    </div>
                    {isActive(p.href) && <div className="w-1.5 h-1.5 bg-white/60" />}
                  </div>
                </Link>
              ))}

              <div className="border-t border-white/08 my-2" />
              <p className="text-xs font-mono text-white/30 px-3 pt-1 pb-1 uppercase tracking-widest">More</p>

              <Link href="/services/commercial">
                <div
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center justify-between px-3 py-4 border-l-2 transition-all
                    ${isActive("/services/commercial")
                      ? 'border-white/40 bg-white/04 text-white'
                      : 'border-transparent hover:bg-white/03 hover:border-white/20 text-white/55'}
                  `}
                >
                  <div>
                    <div className="text-sm font-black tracking-widest text-inherit">COMMERCIAL</div>
                    <div className="text-[10px] font-bold tracking-wider text-white/30">VOLUME PICKUP</div>
                  </div>
                </div>
              </Link>

              {[
                { href: "/about",   label: "About" },
                { href: "/impact",  label: "Impact" },
                { href: "/news",    label: "News" },
                { href: "/contact", label: "Contact" },
              ].map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    onClick={() => setIsOpen(false)}
                    className={`
                      block px-3 py-3 text-[13px] font-bold border-l-2 transition-all uppercase tracking-widest
                      ${isActive(link.href)
                        ? 'border-white/40 text-white bg-white/04'
                        : 'border-transparent text-white/40 hover:bg-white/03 hover:text-white/70'}
                    `}
                  >
                    {link.label}
                  </div>
                </Link>
              ))}

              <div className="px-3 pt-4">
                <Link href="/donate">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center justify-center gap-2 bg-action text-surface-base font-black py-3 px-6 text-sm tracking-widest uppercase"
                  >
                    <Heart className="w-4 h-4" />
                    <span>Donate</span>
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
