import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { useCart } from '../features/cart/CartContext';
import {
  ShoppingCart,
  Menu,
  X,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  ShieldCheck,
  PackageCheck,
  Scissors,
  Cake,
  Sparkles,
  Printer,
  Camera,
  Footprints,
  BedDouble,
  PhoneCall,
  MapPin,
  ArrowUpRight,
} from 'lucide-react';
import { Button } from './Button';
import { Badge } from './Badge';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, isStaff } = useAuth();
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unitsDropdownOpen, setUnitsDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  // All 7 Official EDC FUDMA Business Units
  const businessUnits = [
    {
      name: 'Tailoring Unit',
      slug: 'tailoring-unit',
      tagline: 'Academic regalia, science lab coats & corporate apparel',
      icon: <Scissors className="w-4 h-4 text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      name: 'Bakery Unit',
      slug: 'bakery-unit',
      tagline: 'Fresh campus bread, pastries & celebration cakes',
      icon: <Cake className="w-4 h-4 text-amber-600" />,
      bg: 'bg-amber-50',
    },
    {
      name: 'Hair Making Unit',
      slug: 'hair-making-unit',
      tagline: 'Custom wigs, braiding & hair treatment',
      icon: <Sparkles className="w-4 h-4 text-rose-600" />,
      bg: 'bg-rose-50',
    },
    {
      name: 'Printing Unit',
      slug: 'printing-unit',
      tagline: 'Large-format flex banners, PVC ID cards & publications',
      icon: <Printer className="w-4 h-4 text-blue-600" />,
      bg: 'bg-blue-50',
    },
    {
      name: 'One Minute Passport',
      slug: 'one-minute-passport',
      tagline: 'Instant studio digital & printed passport photographs',
      icon: <Camera className="w-4 h-4 text-purple-600" />,
      bg: 'bg-purple-50',
    },
    {
      name: 'Shoe and Bags Unit',
      slug: 'shoe-and-bags-unit',
      tagline: 'Handcrafted leather footwear & conference bags',
      icon: <Footprints className="w-4 h-4 text-yellow-700" />,
      bg: 'bg-yellow-50',
    },
    {
      name: 'Bedding Unit',
      slug: 'bedding-unit',
      tagline: 'Hostel & residential bedsheets, duvets & pillows',
      icon: <BedDouble className="w-4 h-4 text-teal-600" />,
      bg: 'bg-teal-50',
    },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-xl shadow-[0_1px_3px_rgba(15,23,42,0.06)] border-b border-slate-200/80 transition-all">
      {/* Sleek Institutional Top Bar */}
      <div className="bg-fudma-green-950 text-white text-xs py-1.5 px-4 sm:px-6 border-b border-fudma-green-900/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-fudma-gold animate-pulse" />
            <span className="font-semibold text-fudma-gold uppercase tracking-wider">
              Federal University Dutsin-Ma
            </span>
            <span className="hidden sm:inline text-emerald-700">•</span>
            <span className="hidden sm:inline font-bold text-amber-300 tracking-wide">
              "OUR SKILLS, YOUR SOLUTIONS."
            </span>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-fudma-gold" />
              <span className="truncate max-w-[200px] sm:max-w-none">Sports Complex Take Off Campus</span>
            </div>
            <div className="hidden md:flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-fudma-gold" />
              <a href="tel:+2348036952915" className="hover:text-white transition font-medium">
                +234 803 695 2915
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-fudma-green-700 via-fudma-green-800 to-fudma-green-950 flex items-center justify-center text-white shadow-md shadow-fudma-green-900/15 ring-1 ring-fudma-gold/30 group-hover:scale-105 transition-transform">
              <span className="font-heading font-black text-base sm:text-lg text-fudma-gold tracking-tight">
                EDC
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-extrabold text-slate-900 text-base sm:text-lg leading-tight tracking-tight">
                  EDC FUDMA
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-fudma-green-800 border border-emerald-200">
                  OFFICIAL
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium">
                Entrepreneurship Development Centre
              </p>
            </div>
          </Link>

          {/* Modern Pill Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60 text-sm font-medium">
            <Link
              to="/"
              className={`px-3.5 py-1.5 rounded-xl transition-all ${isActive('/')
                  ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Home
            </Link>

            {/* 7 Units Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setUnitsDropdownOpen(true)}
              onMouseLeave={() => setUnitsDropdownOpen(false)}
            >
              <button
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all ${isActive('/units')
                    ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                  }`}
                onClick={() => setUnitsDropdownOpen(!unitsDropdownOpen)}
              >
                <span>7 Business Units</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {unitsDropdownOpen && (
                <div className="absolute top-full left-0 pt-2 w-80 z-50">
                  <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-2">
                    <div className="px-3 py-2 flex items-center justify-between border-b border-slate-100">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Official Enterprise Units
                      </span>
                      <Badge variant="gold" size="sm">
                        7 Units
                      </Badge>
                    </div>
                    <div className="py-1 space-y-0.5 max-h-80 overflow-y-auto">
                      {businessUnits.map(unit => (
                        <Link
                          key={unit.slug}
                          to={`/units/${unit.slug}`}
                          className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition group"
                          onClick={() => setUnitsDropdownOpen(false)}
                        >
                          <div className={`w-8 h-8 rounded-xl ${unit.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                            {unit.icon}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900 group-hover:text-fudma-green-700 transition">
                              {unit.name}
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-1">{unit.tagline}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="pt-1.5 mt-1 border-t border-slate-100">
                      <Link
                        to="/units"
                        className="flex items-center justify-center gap-1 text-xs font-bold text-fudma-green-800 hover:bg-emerald-50/70 rounded-xl py-2 transition"
                        onClick={() => setUnitsDropdownOpen(false)}
                      >
                        <span>Explore All 7 Units</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/products"
              className={`px-3.5 py-1.5 rounded-xl transition-all ${isActive('/products')
                  ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Marketplace
            </Link>

            <Link
              to="/custom-orders"
              className={`px-3.5 py-1.5 rounded-xl transition-all ${isActive('/custom-orders')
                  ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Custom Request
            </Link>

            <Link
              to="/track-order"
              className={`px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${isActive('/track-order')
                  ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              <PackageCheck className="w-3.5 h-3.5 text-fudma-gold-dark" />
              <span>Track Order</span>
            </Link>

            <Link
              to="/about"
              className={`px-3.5 py-1.5 rounded-xl transition-all ${isActive('/about')
                  ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              About
            </Link>

            <Link
              to="/contact"
              className={`px-3.5 py-1.5 rounded-xl transition-all ${isActive('/contact')
                  ? 'bg-white text-fudma-green-800 font-bold shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Action Icons: Cart & Auth */}
          <div className="flex items-center gap-2.5">
            {/* Cart Button */}
            <Link
              to="/cart"
              className="relative p-2.5 text-slate-700 hover:text-fudma-green-800 bg-slate-100/80 hover:bg-emerald-50 rounded-xl border border-slate-200/70 transition"
              aria-label="View Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-fudma-green-700 text-[11px] font-bold text-fudma-gold shadow-sm ring-2 ring-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Authenticated User Pill + Quick Console Button */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={isStaff ? '/admin' : '/customer'}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-fudma-green-800 hover:bg-fudma-green-900 text-white text-xs font-bold shadow-sm transition"
                >
                  {isStaff ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-fudma-gold" />
                      <span>Admin Console</span>
                    </>
                  ) : (
                    <>
                      <LayoutDashboard className="w-3.5 h-3.5 text-fudma-gold" />
                      <span>My Portal</span>
                    </>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white shadow-sm transition text-xs font-semibold text-slate-800"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-fudma-green-700 to-fudma-green-900 text-fudma-gold flex items-center justify-center text-xs font-bold">
                      {user.fullName?.charAt(0) || 'U'}
                    </div>
                    <span className="hidden xl:inline max-w-[110px] truncate">{user.fullName}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-2xl border border-slate-200/80 py-2 z-50">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900 truncate">{user.fullName}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <Badge variant="gold" size="sm" className="mt-1.5">
                          {user.role.replace(/_/g, ' ')}
                        </Badge>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        <Link
                          to={isStaff ? '/admin' : '/customer'}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-fudma-green-800 transition"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          {isStaff ? (
                            <ShieldCheck className="w-4 h-4 text-fudma-green-700" />
                          ) : (
                            <LayoutDashboard className="w-4 h-4 text-fudma-green-700" />
                          )}
                          <span>{isStaff ? 'Admin & Unit Console' : 'Customer Overview'}</span>
                        </Link>

                        <Link
                          to={isStaff ? '/admin/orders' : '/customer/orders'}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          <PackageCheck className="w-4 h-4 text-slate-400" />
                          <span>{isStaff ? 'Manage All Orders' : 'My Orders'}</span>
                        </Link>
                      </div>

                      <div className="px-1.5 pt-1 border-t border-slate-100">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 text-left transition"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="rounded-xl font-bold">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" className="rounded-xl shadow-sm">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-2xl">
          <nav className="flex flex-col gap-1.5">
            <Link
              to="/"
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>

            <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
                  7 Business Units
                </span>
                <Link
                  to="/units"
                  className="text-xs font-semibold text-fudma-green-700 hover:underline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-1">
                {businessUnits.map(u => (
                  <Link
                    key={u.slug}
                    to={`/units/${u.slug}`}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-white flex items-center gap-2.5 transition"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {u.icon}
                    <span>{u.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/products"
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Marketplace Catalog
            </Link>
            <Link
              to="/custom-orders"
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Custom Request
            </Link>
            <Link
              to="/track-order"
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50 flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <PackageCheck className="w-4 h-4 text-fudma-gold-dark" />
              <span>Track Order</span>
            </Link>
            <Link
              to="/about"
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              About EDC
            </Link>
            <Link
              to="/contact"
              className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-50"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact Us
            </Link>

            {isAuthenticated ? (
              <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-2">
                <Link
                  to={isStaff ? '/admin' : '/customer'}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button variant="primary" className="w-full rounded-xl">
                    {isStaff ? 'Open Admin Console' : 'Open My Portal'}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full rounded-xl">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full rounded-xl">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
