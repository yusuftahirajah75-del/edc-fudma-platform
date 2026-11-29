import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { unitsService } from '../services/units.service';
import { productsService } from '../services/products.service';
import { appointmentsService } from '../services/appointments.service';
import { Unit, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Spinner } from '../components/Spinner';
import { Alert } from '../components/Alert';
import { Modal } from '../components/Modal';
import { useAuth } from '../features/auth/AuthContext';
import {
  Scissors,
  Cake,
  Sparkles,
  Printer,
  Camera,
  Footprints,
  BedDouble,
  MapPin,
  Calendar,
  FileText,
  Clock,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';

export const UnitStorefrontPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const [unit, setUnit] = useState<Unit | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Appointment Modal State
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [serviceType, setServiceType] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('MORNING');
  const [appointmentNotes, setAppointmentNotes] = useState('');
  const [appointmentLoading, setAppointmentLoading] = useState(false);
  const [appointmentSuccess, setAppointmentSuccess] = useState<string | null>(null);
  const [appointmentError, setAppointmentError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    const fetchUnitData = async () => {
      setLoading(true);
      setError(null);
      try {
        const unitRes = await unitsService.getBySlug(slug);
        if (unitRes.success && unitRes.data) {
          setUnit(unitRes.data);
          const productsRes = await productsService.getAll({ unitSlug: slug });
          if (productsRes.success && productsRes.data) {
            setProducts(productsRes.data);
          }
        } else {
          setError('Unit not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load business unit');
      } finally {
        setLoading(false);
      }
    };

    fetchUnitData();
  }, [slug]);

  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unit) return;
    if (!isAuthenticated) {
      setAppointmentError('Please sign in or create an account to book an appointment.');
      return;
    }
    setAppointmentLoading(true);
    setAppointmentError(null);
    try {
      const res = await appointmentsService.create({
        unitId: unit.id,
        serviceType,
        preferredDate: new Date(preferredDate).toISOString(),
        preferredTimeSlot,
        notes: appointmentNotes,
      });
      if (res.success) {
        setAppointmentSuccess('Appointment request submitted successfully! EDC staff will confirm your slot.');
        setTimeout(() => {
          setIsAppointmentOpen(false);
          setAppointmentSuccess(null);
          setServiceType('');
          setPreferredDate('');
          setAppointmentNotes('');
        }, 2000);
      }
    } catch (err: any) {
      setAppointmentError(err.response?.data?.message || err.message || 'Failed to schedule appointment');
    } finally {
      setAppointmentLoading(false);
    }
  };

  const getUnitIcon = (code?: string) => {
    switch (code) {
      case 'TAILORING':
        return <Scissors className="w-8 h-8 text-emerald-600" />;
      case 'BAKERY':
        return <Cake className="w-8 h-8 text-amber-600" />;
      case 'HAIR_MAKING':
        return <Sparkles className="w-8 h-8 text-rose-600" />;
      case 'PRINTING':
        return <Printer className="w-8 h-8 text-blue-600" />;
      case 'PASSPORT':
        return <Camera className="w-8 h-8 text-purple-600" />;
      case 'SHOE_BAG':
        return <Footprints className="w-8 h-8 text-yellow-700" />;
      case 'BEDDING':
        return <BedDouble className="w-8 h-8 text-teal-600" />;
      default:
        return <Scissors className="w-8 h-8 text-emerald-600" />;
    }
  };

  const getUnitCapabilities = (code?: string) => {
    switch (code) {
      case 'TAILORING':
        return ['Lab Coats & Protective Wear', 'University Staff & Student Uniforms', 'Corporate & Ceremonial Outfits', 'Custom Tailoring & Fittings'];
      case 'BAKERY':
        return ['Fresh Daily Bread', 'Custom Event Cakes & Inscriptions', 'Doughnuts & Meat Pies', 'Pastries & University Event Catering'];
      case 'HAIR_MAKING':
        return ['Custom Wig Making & Revamping', 'Braids & Cornrows', 'Hair Attachments & Weaves', 'Professional Hair Styling'];
      case 'PRINTING':
        return ['Large Format Flex Banners', 'Flyers, Posters & Handbills', 'Plastic ID Cards & Lanyards', 'Souvenirs, Mugs & Custom Apparel Printing'];
      case 'PASSPORT':
        return ['One Minute Instant Passport Photographs', 'White/Red/Blue Background Conformity', 'Digital & Physical Copies', 'Walk-in & Reserved Sessions'];
      case 'SHOE_BAG':
        return ['Handmade Formal Shoes', 'Leather Sandals & Slippers', 'Bags & Backpacks', 'Wallets, Belts & Leather Repairs'];
      case 'BEDDING':
        return ['Bedsheets (All Bed Sizes)', 'Luxury Duvets & Comforters', 'Pillows & Bolsters', 'Custom Embroidery & Bedding Sets'];
      default:
        return [];
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex justify-center">
        <Spinner size="lg" label="Loading unit storefront..." />
      </div>
    );
  }

  if (error || !unit) {
    return (
      <div className="py-16 max-w-lg mx-auto px-4 text-center">
        <Alert type="error" title="Unit Not Found">
          {error || 'The requested business unit could not be located.'}
        </Alert>
        <div className="mt-4">
          <Link to="/units">
            <Button variant="outline">Browse All Units</Button>
          </Link>
        </div>
      </div>
    );
  }

  const capabilities = getUnitCapabilities(unit.code);

  return (
    <div className="space-y-12 pb-16">
      {/* Unit Hero Banner */}
      <section className="bg-gradient-to-r from-fudma-green-950 via-fudma-green-900 to-fudma-green-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-4 rounded-2xl bg-white shadow-lg flex-shrink-0">
                {getUnitIcon(unit.code)}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs uppercase tracking-wider text-fudma-gold font-bold">
                    EDC Business Unit
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-xs text-slate-300">Sports Complex Take Off Campus</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black font-heading tracking-tight text-white">
                  {unit.name}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                  {unit.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {unit.allowsCustomOrders && (
                    <Badge variant="gold" size="sm">
                      Custom Orders Supported
                    </Badge>
                  )}
                  {unit.allowsAppointments && (
                    <Badge variant="info" size="sm">
                      Appointment Bookings
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-3 flex-shrink-0">
              {unit.allowsCustomOrders && (
                <Link to={`/custom-orders?unit=${unit.code}`}>
                  <Button variant="secondary" className="w-full" leftIcon={<FileText className="w-4 h-4" />}>
                    Request Custom Quote
                  </Button>
                </Link>
              )}
              {unit.allowsAppointments && (
                <Button
                  variant="gold-outline"
                  className="w-full"
                  onClick={() => setIsAppointmentOpen(true)}
                  leftIcon={<Calendar className="w-4 h-4 text-amber-300" />}
                >
                  Book Appointment
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Scope */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold font-heading text-slate-900 mb-3">
            Official Production Scope & Specializations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {capabilities.map((cap, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 text-xs font-medium text-slate-700">
                <CheckCircle className="w-4 h-4 text-fudma-green-700 flex-shrink-0" />
                <span>{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold font-heading text-slate-900">
              Products & Standard Services
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Approved items produced by the {unit.name}
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center max-w-lg mx-auto">
            <h3 className="font-heading font-bold text-slate-800 text-base mb-1">
              Custom Production Available
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Standard catalog listings for {unit.name} are currently quotation-based. Submit your bespoke
              requirements to receive an official price quote.
            </p>
            {unit.allowsCustomOrders && (
              <Link to={`/custom-orders?unit=${unit.code}`}>
                <Button variant="primary" size="sm">
                  Request Custom Quote for {unit.name}
                </Button>
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Appointment Modal */}
      <Modal
        isOpen={isAppointmentOpen}
        onClose={() => setIsAppointmentOpen(false)}
        title={`Book Appointment — ${unit.name}`}
        description="Schedule a fitting, styling session, or passport photograph consultation."
      >
        <form onSubmit={handleBookAppointment} className="space-y-4">
          {appointmentError && <Alert type="error">{appointmentError}</Alert>}
          {appointmentSuccess && <Alert type="success">{appointmentSuccess}</Alert>}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Service Type *</label>
            <input
              type="text"
              required
              placeholder="e.g. Measurement & Fitting / Passport Shoot / Hair Braiding"
              value={serviceType}
              onChange={e => setServiceType(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Date *</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={preferredDate}
                onChange={e => setPreferredDate(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot *</label>
              <select
                value={preferredTimeSlot}
                onChange={e => setPreferredTimeSlot(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fudma-green-500 bg-white"
              >
                <option value="MORNING">Morning (9:00 AM – 12:00 PM)</option>
                <option value="AFTERNOON">Afternoon (1:00 PM – 4:00 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Additional Notes</label>
            <textarea
              rows={3}
              placeholder="Any specific preferences or requests..."
              value={appointmentNotes}
              onChange={e => setAppointmentNotes(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAppointmentOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={appointmentLoading}
            >
              Confirm Appointment Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

