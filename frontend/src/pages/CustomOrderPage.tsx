import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { unitsService } from '../services/units.service';
import { customRequestsService } from '../services/customRequests.service';
import { Unit } from '../types';
import { useAuth } from '../features/auth/AuthContext';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { Spinner } from '../components/Spinner';
import {
  Scissors,
  Cake,
  Sparkles,
  Printer,
  Camera,
  Footprints,
  BedDouble,
  CheckCircle2,
  FileText,
  ArrowRight,
} from 'lucide-react';

export const CustomOrderPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();

  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedUnitCode, setSelectedUnitCode] = useState<string>('BAKERY');
  const [loadingUnits, setLoadingUnits] = useState<boolean>(true);

  // Streamlined Version 1.0 Custom Request Fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [preferredDate, setPreferredDate] = useState('');
  const [keyOption, setKeyOption] = useState('');

  // Submission Status
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdReference, setCreatedReference] = useState<string | null>(null);

  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const res = await unitsService.getAll();
        if (res.success && res.data && res.data.length > 0) {
          setUnits(res.data);
          const paramUnit = searchParams.get('unit');
          if (paramUnit && res.data.some((u: Unit) => u.code === paramUnit)) {
            setSelectedUnitCode(paramUnit);
          } else {
            setSelectedUnitCode(res.data[0].code);
          }
        }
      } catch (err) {
        console.error('Error fetching units:', err);
      } finally {
        setLoadingUnits(false);
      }
    };
    fetchUnits();
  }, [searchParams]);

  const getUnitIcon = (code: string) => {
    switch (code) {
      case 'TAILORING':
        return <Scissors className="w-5 h-5" />;
      case 'BAKERY':
        return <Cake className="w-5 h-5" />;
      case 'HAIR_MAKING':
        return <Sparkles className="w-5 h-5" />;
      case 'PRINTING':
        return <Printer className="w-5 h-5" />;
      case 'PASSPORT':
        return <Camera className="w-5 h-5" />;
      case 'SHOE_BAG':
        return <Footprints className="w-5 h-5" />;
      case 'BEDDING':
        return <BedDouble className="w-5 h-5" />;
      default:
        return <Cake className="w-5 h-5" />;
    }
  };

  const getUnitPlaceholder = (code: string) => {
    switch (code) {
      case 'TAILORING':
        return {
          title: 'e.g., Custom Academic Convocation Gown or Departmental Lab Coats',
          optionLabel: 'Size / Measurements & Fabric Color',
          optionPlaceholder: 'e.g., Chest 42", Length 56", Royal Blue & Gold',
          desc: 'Include garment measurements, embroidery details, or faculty specifications...',
        };
      case 'BAKERY':
        return {
          title: 'e.g., 2-Tier Graduation Celebration Cake',
          optionLabel: 'Preferred Flavor / Size',
          optionPlaceholder: 'e.g., Vanilla & Chocolate, 10-inch, Gold Icing',
          desc: 'Include cake inscription text, dietary notes, or event details...',
        };
      case 'HAIR_MAKING':
        return {
          title: 'e.g., Custom Knotless Box Braided Wig',
          optionLabel: 'Hair Length & Color',
          optionPlaceholder: 'e.g., 24 inches, Color 1B/30 Honey Blonde',
          desc: 'Describe the braid style, cap size, or salon styling request...',
        };
      case 'PRINTING':
        return {
          title: 'e.g., Conference Flex Banner (6ft x 4ft) or PVC ID Cards',
          optionLabel: 'Dimensions & Finish',
          optionPlaceholder: 'e.g., 6ft x 4ft Gloss Flex with Eyelets',
          desc: 'Include text to print, color preferences, and branding requirements...',
        };
      case 'PASSPORT':
        return {
          title: 'e.g., Group Biometric Passport Session',
          optionLabel: 'Background Color & Copies',
          optionPlaceholder: 'e.g., White Background, 8 Printed Copies + Digital',
          desc: 'Specify embassy/registration format or preferred session time...',
        };
      case 'SHOE_BAG':
        return {
          title: 'e.g., Handcrafted Leather Loafers or Conference Tote Bags',
          optionLabel: 'Size & Leather Color',
          optionPlaceholder: 'e.g., Size 43, Dark Brown Genuine Leather',
          desc: 'Describe footwear design, bag dimensions, or departmental branding...',
        };
      case 'BEDDING':
        return {
          title: 'e.g., Custom Cotton Bedsheet & Duvet Set',
          optionLabel: 'Mattress Size & Color Theme',
          optionPlaceholder: 'e.g., 6x6ft Double Bed, Emerald Green & White',
          desc: 'Specify number of pillowcases, hostel mattress dimensions, or embroidery...',
        };
      default:
        return {
          title: 'e.g., Custom Production Request',
          optionLabel: 'Size / Color / Preference',
          optionPlaceholder: 'e.g., Standard specification',
          desc: 'Provide details for your custom order...',
        };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError('Please sign in first to submit a custom request.');
      return;
    }

    const selectedUnit = units.find((u) => u.code === selectedUnitCode);
    if (!selectedUnit) {
      setError('Please select one of our 4 business units.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await customRequestsService.create({
        unitId: selectedUnit.id,
        requestType: `${selectedUnitCode}_CUSTOM`,
        title: title || `${selectedUnit.name} Custom Order`,
        description,
        quantity: Number(quantity) || 1,
        preferredCompletionDate: preferredDate ? new Date(preferredDate).toISOString() : undefined,
        specifications: {
          unitCode: selectedUnitCode,
          keyPreference: keyOption || 'Standard',
          notes: description,
        },
        referenceImageUrls: [],
      });

      if (res.success && res.data) {
        setCreatedReference(res.data.referenceNumber || (res.data as any).requestNumber);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to submit custom request. Please verify your inputs.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (createdReference) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-lg space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-slate-900">
            Custom Request Submitted!
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your custom request has been sent to the unit manager. Keep your reference number below to
            track updates in your portal:
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 inline-block">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
              Request Reference
            </span>
            <span className="text-xl font-black text-fudma-green-800 font-mono">
              {createdReference}
            </span>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link to="/customer/custom-requests">
              <Button variant="primary" className="rounded-xl">
                View My Requests
              </Button>
            </Link>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => {
                setCreatedReference(null);
                setTitle('');
                setDescription('');
                setKeyOption('');
              }}
            >
              Submit Another
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const placeholders = getUnitPlaceholder(selectedUnitCode);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      {/* Header */}
      <div>
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-fudma-green-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
          Simplified Custom Order • Version 1.0
        </span>
        <h1 className="text-2xl sm:text-4xl font-black font-heading text-slate-900 mt-2">
          Request a Custom Product
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Need a personalized celebration cake, custom braided wig, bespoke leather shoes/bags, or custom
          bedding? Fill out this quick 1-minute form.
        </p>
      </div>

      {!isAuthenticated && (
        <Alert type="warning" title="Sign In Required to Submit">
          Please{' '}
          <Link to="/login?redirect=/custom-orders" className="font-bold underline">
            Sign In with 1 Click
          </Link>{' '}
          so we can link your custom order to your account.
        </Alert>
      )}

      {error && <Alert type="error">{error}</Alert>}

      {loadingUnits ? (
        <div className="py-12 flex justify-center">
          <Spinner label="Loading 4 business units..." />
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6"
        >
          {/* Step 1: Select 1 of 4 Units */}
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              1. Choose Business Unit
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {units.map((unit) => {
                const active = selectedUnitCode === unit.code;
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => setSelectedUnitCode(unit.code)}
                    className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? 'border-fudma-green-700 bg-emerald-50/70 text-fudma-green-900 ring-2 ring-fudma-green-600/20 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl mb-2 ${
                        active
                          ? 'bg-fudma-green-800 text-fudma-gold'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {getUnitIcon(unit.code)}
                    </div>
                    <span className="text-xs font-extrabold leading-tight">{unit.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Essential Request Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                What would you like us to make? *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={placeholders.title}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Quantity *</label>
              <input
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {placeholders.optionLabel}
              </label>
              <input
                type="text"
                value={keyOption}
                onChange={(e) => setKeyOption(e.target.value)}
                placeholder={placeholders.optionPlaceholder}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Preferred Pickup / Delivery Date
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Additional Instructions or Specifications *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={placeholders.desc}
              className="w-full text-xs rounded-xl border border-slate-300 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-4">
            <p className="text-[11px] text-slate-500">
              Our unit manager will review your request and confirm pricing promptly.
            </p>
            <Button
              type="submit"
              size="lg"
              variant="primary"
              className="rounded-xl"
              isLoading={submitting}
              disabled={!isAuthenticated}
              leftIcon={<FileText className="w-4 h-4" />}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Submit Custom Request
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
