import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  FileText,
  BadgeDollarSign,
  Users,
  LifeBuoy,
  Calendar,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '../components/Badge';

export interface DashboardLayoutProps {
  type: 'admin' | 'customer';
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ type }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const adminLinks = [
    { name: 'Overview', path: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Orders', path: '/admin/orders', icon: <ShoppingBag className="w-5 h-5" /> },
    { name: 'Custom Requests', path: '/admin/custom-requests', icon: <Layers className="w-5 h-5" /> },
    { name: 'Quotations', path: '/admin/quotations', icon: <FileText className="w-5 h-5" /> },
    { name: 'Products & Stock', path: '/admin/products', icon: <Package className="w-5 h-5" /> },
    { name: '7 Business Units', path: '/admin/units', icon: <Store className="w-5 h-5" /> },
    { name: 'Finance & Payments', path: '/admin/finance', icon: <BadgeDollarSign className="w-5 h-5" /> },
    { name: 'Staff Management', path: '/admin/staff', icon: <Users className="w-5 h-5" /> },
    { name: 'Support & Enquiries', path: '/admin/support', icon: <LifeBuoy className="w-5 h-5" /> },
  ];

  const customerLinks = [
    { name: 'My Overview', path: '/customer', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'My Orders', path: '/customer/orders', icon: <ShoppingBag className="w-5 h-5" /> },
    { name: 'Custom Requests', path: '/customer/custom-requests', icon: <Layers className="w-5 h-5" /> },
    { name: 'Quotations', path: '/customer/quotations', icon: <FileText className="w-5 h-5" /> },
    { name: 'Appointments', path: '/customer/appointments', icon: <Calendar className="w-5 h-5" /> },
    { name: 'Support Tickets', path: '/customer/support', icon: <LifeBuoy className="w-5 h-5" /> },
  ];

  const links = type === 'admin' ? adminLinks : customerLinks;

  const isActive = (path: string) => {
    if (path === '/admin' || path === '/customer') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-fudma-green-950 text-white p-4 sticky top-0 z-30 shadow">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-xl hover:bg-fudma-green-900"
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-heading font-black text-fudma-gold text-lg">EDC FUDMA</span>
          <span className="text-xs text-slate-300">
            {type === 'admin' ? 'Admin v1.0' : 'Customer Portal'}
          </span>
        </div>
        <Link
          to="/"
          className="text-xs text-fudma-gold hover:underline inline-flex items-center gap-1"
        >
          <span>Storefront</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 z-40 h-screen w-64 bg-fudma-green-950 text-white flex flex-col justify-between transition-transform duration-200 ease-in-out shadow-2xl ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
      >
        <div>
          {/* Brand header */}
          <div className="p-6 border-b border-fudma-green-900/80">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-fudma-gold to-amber-500 text-fudma-green-950 flex items-center justify-center font-heading font-black text-lg shadow">
                EDC
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-white text-base leading-tight">
                  EDC FUDMA
                </h2>
                <p className="text-[10px] text-fudma-gold uppercase tracking-wider font-bold">
                  {type === 'admin' ? 'Admin Console v1.0' : 'Customer Portal'}
                </p>
              </div>
            </Link>

            <div className="mt-4 pt-3 border-t border-fudma-green-900/60">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200 truncate">
                  {user?.fullName}
                </span>
                <Badge variant="gold" size="sm">
                  {user?.role.replace(/_/g, ' ')}
                </Badge>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {links.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold transition-all ${active
                      ? 'bg-fudma-gold text-fudma-green-950 font-extrabold shadow-sm'
                      : 'text-slate-300 hover:bg-fudma-green-900/80 hover:text-white'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={active ? 'text-fudma-green-950' : 'text-slate-400'}>
                      {link.icon}
                    </span>
                    <span>{link.name}</span>
                  </div>
                  {active && <ChevronRight className="w-4 h-4 text-fudma-green-950" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-fudma-green-900/80 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between px-4 py-2.5 rounded-xl text-xs text-slate-300 hover:bg-fudma-green-900 hover:text-white transition"
          >
            <div className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-fudma-gold" />
              <span className="font-semibold">Public Storefront</span>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs text-red-300 hover:bg-red-950/50 hover:text-red-200 transition font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Header */}
        <header className="hidden md:flex items-center justify-between bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-8 py-4 sticky top-0 z-20">
          <div>
            <h1 className="text-lg font-black font-heading text-slate-900">
              {type === 'admin' ? 'EDC FUDMA Operations Console (v1.0)' : 'Customer Portal'}
            </h1>
            <p className="text-xs text-slate-500">
              {type === 'admin'
                ? 'Simplified 1-click management for orders, custom requests, products, and 4 units'
                : 'Track your orders and custom requests across our 4 campus units'}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-xs font-bold text-fudma-green-800 hover:text-fudma-green-950 flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 transition"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {/* Dynamic Nested Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Backdrop for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
