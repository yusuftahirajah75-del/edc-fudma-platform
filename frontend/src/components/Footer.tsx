import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle, Shield, ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const units = [
    { name: 'Tailoring Unit', slug: 'tailoring-unit' },
    { name: 'Bakery Unit', slug: 'bakery-unit' },
    { name: 'Hair Making Unit', slug: 'hair-making-unit' },
    { name: 'Printing Unit', slug: 'printing-unit' },
    { name: 'One Minute Passport', slug: 'one-minute-passport' },
    { name: 'Shoe and Bags Unit', slug: 'shoe-and-bags-unit' },
    { name: 'Bedding Unit', slug: 'bedding-unit' },
  ];

  return (
    <footer className="bg-fudma-green-950 text-slate-300 border-t border-fudma-green-900">
      {/* Modern Slogan Callout Banner */}
      <div className="bg-gradient-to-r from-fudma-green-900 via-fudma-green-800 to-fudma-green-900 py-8 px-4 border-b border-fudma-green-700/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-fudma-gold font-bold">
              Official EDC FUDMA Motto
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white font-heading tracking-wide mt-1">
              "OUR SKILLS, <span className="text-amber-400 font-extrabold">YOUR SOLUTIONS.</span>"
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/custom-orders"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-fudma-gold text-fudma-green-950 font-bold text-xs hover:bg-amber-300 transition shadow-sm"
            >
              <span>Request Custom Order</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href="https://wa.me/2348036952915?text=Hello%20EDC%20FUDMA,%20I%20would%20like%20to%20make%20an%20enquiry"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-500 transition shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Support</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Identity & Official Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-fudma-gold text-fudma-green-950 flex items-center justify-center font-heading font-black text-lg shadow-md">
                EDC
              </div>
              <div>
                <h3 className="font-heading font-bold text-white text-base leading-tight">
                  EDC FUDMA
                </h3>
                <p className="text-[11px] text-fudma-gold font-medium">FUDMA Digital Enterprise</p>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Entrepreneurship Development Centre, Federal University Dutsin-Ma. Delivering quality
              campus-made products and custom solutions across our 7 official enterprise units.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-fudma-gold flex-shrink-0 mt-0.5" />
                <span>Sports Complex Take Off Campus, Federal University Dutsin-Ma, Katsina State</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-fudma-gold flex-shrink-0" />
                <span>+234 803 695 2915 / 07040433707</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-fudma-gold flex-shrink-0" />
                <span>edc@fudma.edu.ng</span>
              </div>
            </div>
          </div>

          {/* Column 2: 7 Official Business Units */}
          <div>
            <h4 className="font-heading font-bold text-white text-xs uppercase tracking-wider mb-4 border-b border-fudma-green-800 pb-2.5">
              Our 7 Business Units
            </h4>
            <ul className="space-y-2 text-xs">
              {units.map(unit => (
                <li key={unit.slug}>
                  <Link
                    to={`/units/${unit.slug}`}
                    className="hover:text-fudma-gold transition flex items-center justify-between py-0.5 group"
                  >
                    <span className="font-medium">{unit.name}</span>
                    <span className="text-slate-500 group-hover:text-fudma-gold text-[10px] transition">
                      Explore →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Navigation */}
          <div>
            <h4 className="font-heading font-bold text-white text-xs uppercase tracking-wider mb-4 border-b border-fudma-green-800 pb-2.5">
              Quick Access
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/products" className="hover:text-fudma-gold transition">
                  Product Marketplace
                </Link>
              </li>
              <li>
                <Link to="/custom-orders" className="hover:text-fudma-gold transition">
                  Submit Custom Request
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-fudma-gold transition">
                  Track Existing Order
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-fudma-gold transition">
                  About EDC FUDMA
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-fudma-gold transition">
                  Contact & Campus Map
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-fudma-gold transition">
                  Customer & Staff Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Institutional & Trust */}
          <div>
            <h4 className="font-heading font-bold text-white text-xs uppercase tracking-wider mb-4 border-b border-fudma-green-800 pb-2.5">
              Institutional Quality
            </h4>
            <div className="rounded-2xl bg-fudma-green-900/60 p-4 border border-fudma-green-800/80 text-xs space-y-2">
              <div className="flex items-center gap-2 text-fudma-gold font-bold">
                <Shield className="w-4 h-4" />
                <span>Verified FUDMA Quality</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Every item is crafted and inspected at the EDC FUDMA production complex to serve students, staff, and the wider community.
              </p>
            </div>
            <div className="mt-4 pt-2 border-t border-fudma-green-900 text-[11px] text-slate-400">
              <p>Campus Pickup Location:</p>
              <p className="font-semibold text-slate-200 mt-0.5">Sports Complex Take Off Campus</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-fudma-green-900/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {currentYear} Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-fudma-gold transition">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-fudma-gold transition">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
