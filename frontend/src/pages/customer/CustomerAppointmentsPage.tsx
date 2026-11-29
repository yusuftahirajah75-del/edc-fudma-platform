import React, { useEffect, useState } from 'react';
import { appointmentsService } from '../../services/appointments.service';
import { Appointment } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { Calendar, Clock, MapPin } from 'lucide-react';

export const CustomerAppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await appointmentsService.getAll();
        if (res.success && res.data) {
          setAppointments(res.data);
        }
      } catch (err) {
        console.error('Error loading appointments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <Badge variant="success">Confirmed</Badge>;
      case 'COMPLETED':
        return <Badge variant="default">Completed</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">Cancelled</Badge>;
      case 'RESCHEDULED':
        return <Badge variant="warning">Rescheduled</Badge>;
      default:
        return <Badge variant="info">Pending Confirmation</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Service Appointments
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Consultation, tailoring fittings, hair styling, and passport photography sessions.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading appointments..." />
        </div>
      ) : appointments.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {appointments.map(apt => (
            <div
              key={apt.id}
              className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <Badge variant="gold" size="sm">
                  {apt.unit?.name || 'EDC Unit'}
                </Badge>
                {getStatusBadge(apt.status)}
              </div>

              <div>
                <h3 className="font-bold text-sm text-slate-900 font-heading">{apt.serviceType}</h3>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-fudma-green-800" />
                    <span>{formatDateTime(apt.preferredDate)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-fudma-gold" />
                    <span>Slot: {apt.preferredTimeSlot}</span>
                  </div>
                </div>
              </div>

              {apt.notes && (
                <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  Notes: "{apt.notes}"
                </p>
              )}

              {apt.staffNotes && (
                <p className="text-[11px] text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 font-medium">
                  Staff Update: {apt.staffNotes}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Calendar className="w-8 h-8 text-slate-400" />}
          title="No appointments scheduled"
          description="Book a measurement session, instant passport photograph, or hair styling appointment through any of our unit storefronts."
          actionLabel="View 7 Business Units"
          actionHref="/units"
        />
      )}
    </div>
  );
};

