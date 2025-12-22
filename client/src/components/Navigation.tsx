import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Recycle, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Home" },
    { href: "/recycling", label: "Mattress Recycling" },
    { href: "/beds", label: "BEDS Program" },
    { href: "/donate", label: "Donate" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) => location === path;

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2 group cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white transition-transform group-hover:scale-110">
                <Recycle className="w-6 h-6" />
              </div>
              <span className="font-display font-bold text-2xl text-primary tracking-tight">
                Kernovate
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-8">
            {links.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`
                  relative text-sm font-medium transition-colors duration-200
                  ${isActive(link.href) ? 'text-primary' : 'text-muted-foreground hover:text-primary'}
                `}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.div
                    layoutId="underline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent"
                  />
                )}
              </Link>
            ))}
            <Link href="/donate">
              <button className="flex items-center gap-2 bg-accent hover:bg-accent/90 text-primary font-bold py-2.5 px-6 rounded-full transition-all hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0">
                <Heart className="w-4 h-4" />
                <span>Donate</span>
              </button>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-primary hover:text-primary hover:bg-secondary/20 focus:outline-none"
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
            <div className="px-4 pt-2 pb-6 space-y-1">
              {links.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div 
                    onClick={() => setIsOpen(false)}
                    className={`
                      block px-3 py-4 rounded-md text-base font-medium border-l-4 transition-all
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
                  <button onClick={() => setIsOpen(false)} className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 px-6 rounded-xl shadow-lg">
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
