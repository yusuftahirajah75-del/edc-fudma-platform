import React, { useEffect, useState } from 'react';
import { unitsService } from '../services/units.service';
import { Unit } from '../types';
import { UnitCard } from '../components/UnitCard';
import { Spinner } from '../components/Spinner';

export const UnitsPage: React.FC = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const res = await unitsService.getAll();
        if (res.success && res.data) {
          setUnits(res.data);
        }
      } catch (err) {
        console.error('Error fetching units:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUnits();
  }, []);

  return (
    <div className="py-12 sm:py-16 space-y-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="max-w-3xl">
        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-fudma-green-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
          Entrepreneurship Development Centre • FUDMA Branch
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-heading text-slate-900 mt-2">
          Our Seven Official Business Units
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          EDC FUDMA operates seven commercial and vocational units at the Take Off Campus Sports Complex:
          Tailoring, Bakery, Hair Making, Printing, One Minute Passport, Shoes & Bags, and Bedding. Select
          any unit below to browse ready-made products or request a custom order.
        </p>
      </div>

      {/* Units Grid */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading business units..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {units.map((unit) => (
            <UnitCard key={unit.id} unit={unit} />
          ))}
        </div>
      )}
    </div>
  );
};
