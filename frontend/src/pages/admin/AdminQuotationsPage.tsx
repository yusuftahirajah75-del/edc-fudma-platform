import React, { useEffect, useState } from 'react';
import { quotationsService } from '../../services/quotations.service';
import { unitsService } from '../../services/units.service';
import { Quotation, Unit } from '../../types';
import { formatNGN, formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import { Alert } from '../../components/Alert';
import { Plus, Trash2, FileText, CheckCircle2 } from 'lucide-react';

export const AdminQuotationsPage: React.FC = () => {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  // New Quote Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [customRequestId, setCustomRequestId] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('0');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [validDays, setValidDays] = useState(14);
  const [customerNote, setCustomerNote] = useState('');
  const [terms, setTerms] = useState(
    'Quotation valid for stated period. Production commences upon confirmed payment.'
  );

  // Line items state
  const [items, setItems] = useState<Array<{ description: string; quantity: number; unitPrice: number }>>([
    { description: '', quantity: 1, unitPrice: 0 },
  ]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchQuotations = async () => {
    try {
      const [quotesRes, unitsRes] = await Promise.all([
        quotationsService.getAll({ limit: 100 }),
        unitsService.getAll(),
      ]);
      if (quotesRes.success && quotesRes.data) setQuotations(quotesRes.data);
      if (unitsRes.success && unitsRes.data) {
        setUnits(unitsRes.data);
        if (unitsRes.data.length > 0) setUnitId(unitsRes.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load quotations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const handleAddItem = () => {
    setItems(prev => [...prev, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await quotationsService.create({
        unitId,
        customerId,
        customRequestId: customRequestId || undefined,
        items,
        deliveryFee: Number(deliveryFee),
        discountAmount: Number(discountAmount),
        validDays: Number(validDays),
        customerNote: customerNote || undefined,
        termsAndConditions: terms,
      });

      if (res.success) {
        setSuccess('Official quotation generated and sent to customer!');
        setTimeout(() => {
          setCreateModalOpen(false);
          setSuccess(null);
          setCustomerId('');
          setCustomRequestId('');
          setItems([{ description: '', quantity: 1, unitPrice: 0 }]);
          fetchQuotations();
        }, 1200);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to issue quotation.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            Official Quotations Console
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Issue legally compliant, itemized cost estimates for bespoke orders.
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          onClick={() => setCreateModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Issue New Quotation
        </Button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading quotations console..." />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Quote Number</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Valid Until</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.map(quote => (
                <tr key={quote.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {quote.quotationNumber}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {quote.user?.fullName || quote.customerId}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="gold" size="sm">
                      {quote.unit?.name || 'Unit'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-black text-fudma-green-800">
                    {formatNGN(quote.totalAmount)}
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        quote.status === 'ACCEPTED'
                          ? 'success'
                          : quote.status === 'REJECTED'
                          ? 'danger'
                          : quote.status === 'EXPIRED'
                          ? 'default'
                          : 'gold'
                      }
                      size="sm"
                    >
                      {quote.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-slate-500">{formatDateTime(quote.validUntil)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Issue Quotation Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Issue Official Quotation"
        description="Provide itemized pricing for a customer's custom order or inquiry."
        maxWidth="2xl"
      >
        <form onSubmit={handleCreateQuotation} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success">{success}</Alert>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Customer User ID *</label>
              <input
                type="text"
                required
                value={customerId}
                onChange={e => setCustomerId(e.target.value)}
                placeholder="UUID of registered customer"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">EDC Business Unit *</label>
              <select
                value={unitId}
                onChange={e => setUnitId(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                {units.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Custom Order Request ID (Optional)
            </label>
            <input
              type="text"
              value={customRequestId}
              onChange={e => setCustomRequestId(e.target.value)}
              placeholder="UUID of linked custom request"
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 font-mono"
            />
          </div>

          {/* Line items */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">Itemized Line Items *</span>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-xs text-fudma-green-800 font-bold hover:underline"
              >
                + Add Item
              </button>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  placeholder="Item description (e.g. Science Faculty Lab Coat)"
                  value={item.description}
                  onChange={e => handleItemChange(idx, 'description', e.target.value)}
                  className="flex-1 text-xs rounded-xl border border-slate-300 px-3 py-1.5"
                />
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={e => handleItemChange(idx, 'quantity', Number(e.target.value))}
                  className="w-16 text-xs rounded-xl border border-slate-300 px-2 py-1.5"
                />
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="Unit Price"
                  value={item.unitPrice}
                  onChange={e => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                  className="w-24 text-xs rounded-xl border border-slate-300 px-2 py-1.5"
                />
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Delivery Fee</label>
              <input
                type="number"
                min={0}
                value={deliveryFee}
                onChange={e => setDeliveryFee(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Discount</label>
              <input
                type="number"
                min={0}
                value={discountAmount}
                onChange={e => setDiscountAmount(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Validity (Days)</label>
              <input
                type="number"
                min={1}
                value={validDays}
                onChange={e => setValidDays(Number(e.target.value))}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Customer Note</label>
            <textarea
              rows={2}
              value={customerNote}
              onChange={e => setCustomerNote(e.target.value)}
              placeholder="e.g. Includes delivery to Science Faculty Dean's Office."
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={saving}>
              Dispatch Quotation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

