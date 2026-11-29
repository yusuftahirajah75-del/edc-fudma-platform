import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productsService } from '../services/products.service';
import { unitsService } from '../services/units.service';
import { Product, Unit } from '../types';
import { ProductCard } from '../components/ProductCard';
import { UnitCard } from '../components/UnitCard';
import { Button } from '../components/Button';
import { Spinner } from '../components/Spinner';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  PhoneCall,
  Clock,
  MapPin,
  CheckCircle2,
  PackageCheck,
  ChevronRight,
  FileText,
  Cake,
  Footprints,
  BedDouble,
  Scissors,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [unitsRes, productsRes] = await Promise.all([
          unitsService.getAll(),
          productsService.getAll({ limit: 8 }),
        ]);

        if (unitsRes.success && unitsRes.data) {
          setUnits(unitsRes.data);
        }
        if (productsRes.success && productsRes.data) {
          setFeaturedProducts(productsRes.data);
        }
      } catch (err) {
        console.error('Error loading homepage data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  return (
    <div className="space-y-16 lg:space-y-24 pb-20">
      {/* Modern Glassmorphic Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-fudma-green-950 via-fudma-green-900 to-emerald-950 text-white py-16 sm:py-24 lg:py-28">
        {/* Ambient Radial Lighting */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-[28rem] h-[28rem] rounded-full bg-fudma-gold/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-[24rem] h-[24rem] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-fudma-gold/40 text-fudma-gold text-xs font-bold mb-6 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-fudma-gold animate-ping" />
                <span>Federal University Dutsin-Ma • EDC Digital Marketplace</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-heading tracking-tight leading-[1.08]">
                OUR SKILLS, <br />
                <span className="text-amber-400 font-black drop-shadow-md tracking-tight inline-block mt-1">
                  YOUR SOLUTIONS.
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                Shop directly from the seven official commercial units of the Entrepreneurship Development
                Centre (EDC), Federal University Dutsin-Ma — featuring bespoke{' '}
                <strong className="text-white font-semibold">Tailoring</strong>, fresh campus{' '}
                <strong className="text-white font-semibold">Bakery</strong> treats,{' '}
                <strong className="text-white font-semibold">Hair Making</strong>, digital{' '}
                <strong className="text-white font-semibold">Printing</strong>,{' '}
                <strong className="text-white font-semibold">One Minute Passport</strong>, handcrafted{' '}
                <strong className="text-white font-semibold">Shoes & Bags</strong>, and{' '}
                <strong className="text-white font-semibold">Bedding</strong>.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/products">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-2xl shadow-lg"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Shop Marketplace
                  </Button>
                </Link>
                <Link to="/custom-orders">
                  <Button
                    size="lg"
                    variant="gold-outline"
                    className="rounded-2xl"
                    leftIcon={<FileText className="w-5 h-5 text-amber-300" />}
                  >
                    Request Custom Order
                  </Button>
                </Link>
                <Link to="/track-order">
                  <Button
                    size="lg"
                    variant="ghost"
                    className="rounded-2xl text-slate-200 hover:text-white hover:bg-white/10"
                    leftIcon={<PackageCheck className="w-4 h-4 text-fudma-gold" />}
                  >
                    Track Order
                  </Button>
                </Link>
              </div>

              {/* Trust Highlights */}
              <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-fudma-gold flex-shrink-0" />
                  <span className="font-medium text-slate-200">7 Official Units</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-fudma-gold flex-shrink-0" />
                  <span className="font-medium text-slate-200">Verified FUDMA Quality</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-fudma-gold flex-shrink-0" />
                  <span className="font-medium text-slate-200">Sports Complex Hub</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-fudma-gold flex-shrink-0" />
                  <span className="font-medium text-slate-200">Fast Campus Pickup</span>
                </div>
              </div>
            </div>

            {/* Hero Right Bento Preview */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <Link
                to="/units/tailoring-unit"
                className="group rounded-3xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 p-5 transition-all hover:-translate-y-1"
              >
                <div className="w-10 h-10 rounded-2xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center mb-3">
                  <Scissors className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-white text-base">Tailoring Unit</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  Science lab coats, convocation gowns & uniforms.
                </p>
              </Link>

              <Link
                to="/units/bakery-unit"
                className="group rounded-3xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 p-5 transition-all hover:-translate-y-1"
              >
                <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-300 flex items-center justify-center mb-3">
                  <Cake className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-white text-base">Bakery Unit</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  Fresh campus bread, meat pies & celebration cakes.
                </p>
              </Link>

              <Link
                to="/units/shoe-and-bags-unit"
                className="group rounded-3xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 p-5 transition-all hover:-translate-y-1"
              >
                <div className="w-10 h-10 rounded-2xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center mb-3">
                  <Footprints className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-white text-base">Shoes & Bags</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  Handcrafted leather footwear & conference bags.
                </p>
              </Link>

              <Link
                to="/units/bedding-unit"
                className="group rounded-3xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 p-5 transition-all hover:-translate-y-1"
              >
                <div className="w-10 h-10 rounded-2xl bg-teal-400/20 text-teal-300 flex items-center justify-center mb-3">
                  <BedDouble className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-white text-base">Bedding Unit</h3>
                <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                  Hostel bedsheets, duvets & orthopedic pillows.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Seven Official Business Units Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-fudma-green-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
              Enterprise Ecosystem
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading mt-2">
              Our Seven Official Business Units
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              Explore our seven specialized campus production units delivering ready-made products, instant
              services, and custom orders.
            </p>
          </div>
          <Link
            to="/units"
            className="mt-4 md:mt-0 text-sm font-bold text-fudma-green-800 hover:text-fudma-green-950 inline-flex items-center gap-1"
          >
            <span>View All 7 Units</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="lg" label="Loading business units..." />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {units.map((unit) => (
              <UnitCard key={unit.id} unit={unit} />
            ))}
          </div>
        )}
      </section>

      {/* Featured Products Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-bold uppercase tracking-wider border border-amber-200">
              Ready to Order
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading mt-2">
              Featured Campus Products
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Order online in seconds for campus pickup at the Sports Complex or hostel delivery.
            </p>
          </div>
          <Link
            to="/products"
            className="mt-4 md:mt-0 text-sm font-bold text-fudma-green-800 hover:text-fudma-green-950 inline-flex items-center gap-1"
          >
            <span>Explore Full Marketplace</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="lg" label="Loading catalog items..." />
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">
            No products published yet. Check back soon or submit a custom request!
          </div>
        )}
      </section>

      {/* Simplified 3-Step Process Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-12 shadow-sm">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-fudma-green-800">
              Fast & Simple Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading mt-1">
              How Ordering Works in 3 Easy Steps
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Whether buying ready-made items or requesting a custom gown, cake, wig, banner, leather bag, or bedding set.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-slate-50/80 p-6 border border-slate-200/60">
              <div className="w-10 h-10 rounded-2xl bg-fudma-green-800 text-fudma-gold font-black flex items-center justify-center mb-4 shadow-sm">
                1
              </div>
              <h3 className="font-heading font-bold text-base text-slate-900 mb-1.5">
                Pick a Product or Custom Request
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Add ready-made items from our 7 units directly to your cart, or submit a simple custom request
                form with your specifications.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50/80 p-6 border border-slate-200/60">
              <div className="w-10 h-10 rounded-2xl bg-fudma-gold text-fudma-green-950 font-black flex items-center justify-center mb-4 shadow-sm">
                2
              </div>
              <h3 className="font-heading font-bold text-base text-slate-900 mb-1.5">
                Quick Confirmation & Payment
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Checkout effortlessly online via Paystack or bank transfer and get an instant order tracking
                number. Unit managers process your order right away.
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50/80 p-6 border border-slate-200/60">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white font-black flex items-center justify-center mb-4 shadow-sm">
                3
              </div>
              <h3 className="font-heading font-bold text-base text-slate-900 mb-1.5">
                Campus Pickup or Hostel Delivery
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Collect your order at the EDC Sports Complex hub on Take Off Campus or receive it directly at
                your hostel or department.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Official Contact & Physical Campus Location */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-fudma-green-950 via-fudma-green-900 to-emerald-950 text-white p-8 sm:p-12 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs uppercase tracking-widest text-fudma-gold font-bold">
                Campus Production Hub
              </span>
              <h2 className="text-2xl sm:text-4xl font-black font-heading mt-2">
                Visit Us at Take Off Campus
              </h2>
              <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                All seven EDC enterprise units operate inside the Sports Complex at the Federal University
                Dutsin-Ma Take Off Campus.
              </p>

              <div className="mt-6 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-fudma-gold/20 flex items-center justify-center text-fudma-gold flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white">Location:</span>
                    <p className="text-slate-300">
                      Sports Complex Take Off Campus, Federal University Dutsin-Ma
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-fudma-gold/20 flex items-center justify-center text-fudma-gold flex-shrink-0">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white">Direct Support & WhatsApp:</span>
                    <p className="text-slate-300">+234 803 695 2915 | 07040433707</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-6">
              <h3 className="font-heading font-bold text-lg text-white mb-4">Operating Schedule</h3>
              <div className="space-y-3 text-xs text-slate-200">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span>Monday – Friday:</span>
                  <span className="font-bold text-fudma-gold">8:00 AM – 5:00 PM</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span>Saturday:</span>
                  <span className="font-bold text-fudma-gold">9:00 AM – 3:00 PM</span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Online Marketplace:</span>
                  <span className="text-emerald-300 font-semibold">Open 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
