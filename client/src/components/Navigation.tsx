import { Link, useLocation } from "wouter";
import { useState, useRef, useEffect } from "react";
import { Menu, X, Heart, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const programs = [
  { href: "/recycling", label: "SPRINGS", sub: "MATTRESS RECYCLING" },
  { href: "/beds",      label: "BEDS",    sub: "EMERGENCY DELIVERY SERVICE" },
  { href: "/works",     label: "WORKS",   sub: "RE-ENTRY EMPLOYMENT" },
];

const secondary = [
  { href: "/about",   label: "About" },
  { href: "/impact",  label: "Impact" },
];

const moreLinks = [
  { href: "/services/commercial", label: "COMMERCIAL", sub: "VOLUME PICKUP" },
  { href: "/news",    label: "NEWS",    sub: null },
  { href: "/contact", label: "CONTACT", sub: null },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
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

  return (
    <nav className="sticky top-0 z-50 w-full bg-[#040f18] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-auto md:h-20 py-3 md:py-0 items-center">

          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
              <img src="/logo-side.png" alt="Kernovate" className="h-16 md:h-20 w-auto brightness-110" />
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-1">

            {/* Three program tiles — the spine */}
            {programs.map((p) => (
              <Link key={p.href} href={p.href}>
                <div
                  data-testid={`nav-${p.label.toLowerCase()}`}
                  className={`
                    relative flex flex-col items-center px-4 py-2 border transition-all duration-200 cursor-pointer
                    ${isActive(p.href)
                      ? 'border-[#2F6B45] bg-[#2F6B45]/15 text-white'
                      : 'border-white/12 hover:border-white/30 hover:bg-white/04 text-white/60 hover:text-white'}
                  `}
                >
                  <span className="text-xs font-black tracking-[0.18em] leading-tight">{p.label}</span>
                  <span className={`text-[9px] font-bold tracking-[0.12em] leading-tight ${isActive(p.href) ? 'text-[#C6A64F]' : 'text-white/30'}`}>
                    {p.sub}
                  </span>
                  {isActive(p.href) && (
                    <motion.div layoutId="nav-indicator" className="absolute -bottom-px left-0 right-0 h-0.5 bg-[#C6A64F]" />
                  )}
                </div>
              </Link>
            ))}

            {/* Divider */}
            <div className="w-px h-8 bg-white/10 mx-2" />

            {/* Secondary text links */}
            {secondary.map((link) => (
              <Link key={link.href} href={link.href}>
                <span
                  data-testid={`nav-${link.label.toLowerCase()}`}
                  className={`
                    text-xs font-bold px-3 py-1 tracking-widest uppercase transition-colors duration-200
                    ${isActive(link.href) ? 'text-white' : 'text-white/40 hover:text-white/80'}
                  `}
                >
                  {link.label}
                </span>
              </Link>
            ))}

            {/* More dropdown */}
            <div className="relative" ref={moreRef}>
              <button
                data-testid="nav-more"
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className={`
                  flex items-center gap-1 text-xs font-bold px-3 py-1 tracking-widest uppercase transition-colors duration-200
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
                    className="absolute top-full right-0 mt-2 w-52 bg-[#040f18] border border-white/15 shadow-2xl z-50"
                  >
                    {moreLinks.map((link, i) => (
                      <Link key={link.href} href={link.href} onClick={() => setIsMoreOpen(false)}>
                        <div
                          data-testid={`nav-more-${link.label.toLowerCase()}`}
                          className={`
                            flex flex-col px-4 py-3.5 cursor-pointer transition-colors
                            ${i < moreLinks.length - 1 ? 'border-b border-white/08' : ''}
                            ${isActive(link.href)
                              ? 'bg-[#2F6B45]/12 text-white'
                              : 'hover:bg-white/04 text-white/55 hover:text-white'}
                          `}
                        >
                          <span className="text-xs font-black tracking-[0.18em]">{link.label}</span>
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

            {/* Divider */}
            <div className="w-px h-8 bg-white/10 mx-2" />

            {/* DONATE — only gold element */}
            <Link href="/donate">
              <button
                data-testid="nav-donate"
                className="flex items-center gap-2 bg-[#C6A64F] hover:bg-[#C6A64F]/90 text-[#071826] font-black py-2.5 px-5 transition-all text-xs tracking-widest uppercase"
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
            className="lg:hidden border-t border-white/08 bg-[#040f18]"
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
                        ? 'border-[#C6A64F] bg-[#2F6B45]/10 text-white'
                        : 'border-transparent hover:bg-white/03 hover:border-white/20 text-white/55'}
                    `}
                  >
                    <div>
                      <div className="text-sm font-black tracking-widest text-inherit">{p.label}</div>
                      <div className="text-[10px] font-bold tracking-wider text-white/30">{p.sub}</div>
                    </div>
                    {isActive(p.href) && <div className="w-1.5 h-1.5 bg-[#C6A64F]" />}
                  </div>
                </Link>
              ))}

              <div className="border-t border-white/08 my-2" />
              <p className="text-xs font-mono text-white/30 px-3 pt-1 pb-1 uppercase tracking-widest">More</p>

              {/* Commercial tile-style in mobile */}
              <Link href="/services/commercial">
                <div
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center justify-between px-3 py-4 border-l-2 transition-all
                    ${isActive("/services/commercial")
                      ? 'border-[#C6A64F] bg-[#2F6B45]/10 text-white'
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
                      block px-3 py-3 text-xs font-bold border-l-2 transition-all uppercase tracking-widest
                      ${isActive(link.href)
                        ? 'border-[#C6A64F] text-white bg-white/04'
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
                    className="w-full flex items-center justify-center gap-2 bg-[#C6A64F] text-[#071826] font-black py-3 px-6 text-sm tracking-widest uppercase"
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
