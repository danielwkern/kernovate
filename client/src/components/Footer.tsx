import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Mail, Clock, MapPin } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <img 
              src="/logo-below.png" 
              alt="Kernovate" 
              className="h-36 w-auto mb-6"
            />
            <p className="text-primary-foreground/80 max-w-sm leading-relaxed mb-6">
              Diverting waste, creating hope, and building a sustainable community one mattress at a time.
            </p>
            <div className="flex space-x-4">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-accent hover:text-primary transition-colors">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display font-bold text-lg mb-4 text-accent">Programs</h3>
            <ul className="space-y-3">
              <li><Link href="/recycling" className="hover:text-accent transition-colors">Mattress Recycling</Link></li>
              <li><Link href="/beds" className="hover:text-accent transition-colors">BEDS Program</Link></li>
              <li><Link href="/donate" className="hover:text-accent transition-colors">Donate</Link></li>
              <li><Link href="/news" className="hover:text-accent transition-colors">News</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display font-bold text-lg mb-4 text-accent">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-accent flex-shrink-0" />
                <a href="mailto:info@kernovate.com" className="hover:text-accent transition-colors">info@kernovate.com</a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                <span className="text-primary-foreground/80">Mon–Sat, 9:00 AM – 6:00 PM</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=107+Caroline+St,+Bloomington,+IL+61701"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors text-primary-foreground/80"
                >
                  107 Caroline St, Bloomington, IL 61701
                </a>
              </li>
              <li><Link href="/contact" className="hover:text-accent transition-colors">Contact Form</Link></li>
              <li><Link href="/about" className="hover:text-accent transition-colors">About Us</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-primary-foreground/60">
          <p>© {currentYear} Kernovate. All rights reserved. | Kernovate is a 501(c)(3) nonprofit organization.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <a href="#" className="hover:text-white">Terms of Service</a>
            <Link href="/admin" className="hover:text-white">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
