import React, { useEffect, useState } from 'react';
import { unitsService } from '../../services/units.service';
import { Unit } from '../../types';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import { Alert } from '../../components/Alert';
import { Store, Edit, CheckCircle2, XCircle, MapPin } from 'lucide-react';

export const AdminUnitsPage: React.FC = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Edit form state
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [allowsCustomOrders, setAllowsCustomOrders] = useState(true);
  const [allowsAppointments, setAllowsAppointments] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const fetchUnits = async () => {
    try {
      const res = await unitsService.getAll();
      if (res.success && res.data) {
        setUnits(res.data);
      }
    } catch (err) {
      console.error('Failed to load units:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  const openEditModal = (unit: Unit) => {
    setSelectedUnit(unit);
    setDescription(unit.description || '');
    setLocation(unit.location || '');
    setAllowsCustomOrders(unit.allowsCustomOrders ?? true);
    setAllowsAppointments(unit.allowsAppointments ?? false);
    setEditModalOpen(true);
  };

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnit) return;
    setSaveLoading(true);
    try {
      const res = await unitsService.update(selectedUnit.id, {
        description,
        location,
        allowsCustomOrders,
        allowsAppointments,
      });
      if (res.success) {
        setSaveSuccess('Unit settings updated successfully!');
        setTimeout(() => {
          setEditModalOpen(false);
          setSaveSuccess(null);
          fetchUnits();
        }, 1200);
      }
    } catch (err: any) {
      console.error('Save unit failed:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Seven Official Business Units Management
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure operations, service capabilities, and workshop locations for all 7 EDC units.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading business units..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {units.map(unit => (
            <div
              key={unit.id}
              className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="gold" size="sm">
                    {unit.code}
                  </Badge>
                  <Badge variant={unit.isActive ? 'success' : 'danger'} size="sm">
                    {unit.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-slate-900 font-heading">{unit.name}</h3>
                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {unit.description || 'No description provided.'}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-fudma-gold flex-shrink-0" />
                    <span className="truncate">{unit.location || 'Sports Complex Take Off Campus'}</span>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="flex items-center gap-1">
                      {unit.allowsCustomOrders ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>Custom Orders</span>
                    </span>
                    <span className="flex items-center gap-1">
                      {unit.allowsAppointments ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>Appointments</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEditModal(unit)}
                  leftIcon={<Edit className="w-3.5 h-3.5" />}
                >
                  Configure Unit
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Unit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={`Configure ${selectedUnit?.name}`}
      >
        <form onSubmit={handleSaveUnit} className="space-y-4">
          {saveSuccess && <Alert type="success">{saveSuccess}</Alert>}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Workshop Location</label>
            <input
              type="text"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allowsCustomOrders}
                onChange={e => setAllowsCustomOrders(e.target.checked)}
                className="rounded text-fudma-green-700"
              />
              <span>Enable Custom Order Requests for this Unit</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={allowsAppointments}
                onChange={e => setAllowsAppointments(e.target.checked)}
                className="rounded text-fudma-green-700"
              />
              <span>Enable Booking Appointments for this Unit</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saveLoading}>
              Save Settings
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
