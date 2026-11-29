import React from 'react';
import { Link } from 'react-router-dom';
import { Unit } from '../types';
import {
  Scissors,
  Cake,
  Sparkles,
  Printer,
  Camera,
  Footprints,
  BedDouble,
  ArrowUpRight,
  MapPin,
} from 'lucide-react';
import { Badge } from './Badge';
import { getUnitFallbackImage, handleImageError } from '../lib/productImages';

export interface UnitCardProps {
  unit: Unit;
}

export const UnitCard: React.FC<UnitCardProps> = ({ unit }) => {
  const getUnitIcon = (code: string) => {
    switch (code) {
      case 'TAILORING':
        return <Scissors className="w-6 h-6 text-emerald-600" />;
      case 'BAKERY':
        return <Cake className="w-6 h-6 text-amber-600" />;
      case 'HAIR_MAKING':
        return <Sparkles className="w-6 h-6 text-rose-600" />;
      case 'PRINTING':
        return <Printer className="w-6 h-6 text-blue-600" />;
      case 'PASSPORT':
        return <Camera className="w-6 h-6 text-purple-600" />;
      case 'SHOE_BAG':
        return <Footprints className="w-6 h-6 text-yellow-700" />;
      case 'BEDDING':
        return <BedDouble className="w-6 h-6 text-teal-600" />;
      default:
        return <Scissors className="w-6 h-6 text-fudma-green-700" />;
    }
  };

  const getUnitThemeBg = (code: string) => {
    switch (code) {
      case 'TAILORING':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/70';
      case 'BAKERY':
        return 'bg-amber-50 text-amber-800 border-amber-200/70';
      case 'HAIR_MAKING':
        return 'bg-rose-50 text-rose-700 border-rose-200/70';
      case 'PRINTING':
        return 'bg-blue-50 text-blue-700 border-blue-200/70';
      case 'PASSPORT':
        return 'bg-purple-50 text-purple-700 border-purple-200/70';
      case 'SHOE_BAG':
        return 'bg-yellow-50 text-yellow-800 border-yellow-200/70';
      case 'BEDDING':
        return 'bg-teal-50 text-teal-700 border-teal-200/70';
      default:
        return 'bg-emerald-50 text-fudma-green-800 border-emerald-200/70';
    }
  };

  const coverImage = unit.bannerUrl || getUnitFallbackImage(unit.code || unit.slug);

  return (
    <Link
      to={`/units/${unit.slug}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-fudma-green-400 hover:shadow-[0_16px_36px_rgba(11,79,38,0.10)]"
    >
      {/* Visual Cover Banner */}
      <div className="relative h-40 w-full overflow-hidden bg-slate-100">
        <img
          src={coverImage}
          alt={unit.name}
          onError={(e) => handleImageError(e)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />

        {/* Floating Icon Pill */}
        <div className={`absolute bottom-3 left-4 p-2.5 rounded-2xl border shadow-sm backdrop-blur-md bg-white/95 ${getUnitThemeBg(unit.code)}`}>
          {getUnitIcon(unit.code)}
        </div>

        {/* Badge Pill */}
        <div className="absolute top-3 right-3 flex gap-1.5">
          {(unit.allowsCustomOrders || (unit as any).supportsCustomOrders) && (
            <Badge variant="outline" size="sm" className="bg-white/95 backdrop-blur-sm">
              Custom Orders
            </Badge>
          )}
          {(unit.allowsAppointments || (unit as any).supportsAppointments) && (
            <Badge variant="gold" size="sm">
              Bookings
            </Badge>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-fudma-green-700 font-heading transition-colors">
            {unit.name}
          </h3>

          <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">
            {unit.description || 'Official EDC FUDMA production and enterprise service unit.'}
          </p>

          {(unit.location || (unit as any).locationDetails) && (
            <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
              <MapPin className="w-3.5 h-3.5 text-fudma-green-700 flex-shrink-0" />
              <span className="truncate">{unit.location || (unit as any).locationDetails}</span>
            </div>
          )}
        </div>

        {/* Modern CTA Footer */}
        <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-fudma-green-800 group-hover:text-fudma-green-950">
          <span>Enter Storefront</span>
          <span className="w-7 h-7 rounded-full bg-emerald-50 group-hover:bg-fudma-green-800 group-hover:text-fudma-gold flex items-center justify-center transition-colors">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
};
