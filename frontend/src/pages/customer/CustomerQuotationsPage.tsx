import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quotationsService } from '../../services/quotations.service';
import { Quotation } from '../../types';
import { formatNGN, formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { Alert } from '../../components/Alert';
import { Modal } from '../../components/Modal';
import { FileText, CheckCircle2, XCircle, ArrowRight, Clock } from 'lucide-react';

export const CustomerQuotationsPage: React.FC = () => {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  // Rejection modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchQuotes = async () => {
    try {
      const res = await quotationsService.getAll();
      if (res.success && res.data) {
        setQuotations(res.data);
      }
    } catch (err: any) {
      console.error('Error fetching quotations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const handleAccept = async (quoteId: string) => {
    setActionLoading(quoteId);
    setError(null);
    try {
      const res = await quotationsService.accept(quoteId);
      if (res.success && res.data) {
        setSuccess('Quotation accepted! Formal order generated successfully.');
        setTimeout(() => {
          navigate(`/customer/orders/${res.data!.order.id}`);
        }, 1500);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to accept quotation.');
      setActionLoading(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuoteId || !rejectionReason.trim()) return;
    setActionLoading(selectedQuoteId);
    try {
      const res = await quotationsService.reject(selectedQuoteId, { rejectionReason });
      if (res.success) {
        setSuccess('Quotation rejected.');
        setRejectModalOpen(false);
        setRejectionReason('');
        fetchQuotes();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reject quotation.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Official Quotations
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Review itemized cost estimates issued by EDC managers for your custom projects.
        </p>
      </div>

      {success && <Alert type="success">{success}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading quotations..." />
        </div>
      ) : quotations.length > 0 ? (
        <div className="space-y-6">
          {quotations.map(quote => (
            <div
              key={quote.id}
              className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4"
            >
              {/* Quotation Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-slate-900">
                      {quote.quotationNumber}
                    </span>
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
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Issued on {formatDateTime(quote.createdAt)} • Valid until{' '}
                    {formatDateTime(quote.validUntil)}
                  </p>
                </div>

                <Badge variant="gold" size="sm">
                  {quote.unit?.name || 'EDC Business Unit'}
                </Badge>
              </div>

              {/* Line Items Table */}
              <div className="rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Price</th>
                      <th className="py-2.5 px-3 text-right">Line Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quote.items?.map(item => (
                      <tr key={item.id}>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{item.description}</td>
                        <td className="py-2.5 px-3 text-center text-slate-600">{item.quantity}</td>
                        <td className="py-2.5 px-3 text-right text-slate-600">
                          {formatNGN(item.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                          {formatNGN(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals & Notes */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2 text-xs">
                <div className="space-y-1 text-slate-500 max-w-sm">
                  {quote.customerNote && (
                    <p className="italic">Staff Note: "{quote.customerNote}"</p>
                  )}
                  {quote.termsAndConditions && (
                    <p className="text-[10px] text-slate-400">{quote.termsAndConditions}</p>
                  )}
                </div>

                <div className="w-full sm:w-64 space-y-1.5 text-right">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal:</span>
                    <span>{formatNGN(quote.subtotalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Delivery Fee:</span>
                    <span>{formatNGN(quote.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                    <span>Total Amount:</span>
                    <span className="text-fudma-green-800 font-black">
                      {formatNGN(quote.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Accept / Reject CTAs if PENDING */}
              {quote.status === 'PENDING' && (
                <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-fudma-red hover:bg-red-50"
                    onClick={() => {
                      setSelectedQuoteId(quote.id);
                      setRejectModalOpen(true);
                    }}
                    disabled={actionLoading === quote.id}
                  >
                    Reject Quote
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleAccept(quote.id)}
                    isLoading={actionLoading === quote.id}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Accept Quotation & Generate Order
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FileText className="w-8 h-8 text-slate-400" />}
          title="No quotations issued yet"
          description="When you request custom orders or bespoke tailoring, our managers evaluate your specs and provide official quotes here."
          actionLabel="Request Custom Order"
          actionHref="/custom-orders"
        />
      )}

      {/* Reject Reason Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Decline Official Quotation"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <p className="text-xs text-slate-600">
            Please let our management know why you are rejecting this quotation so we can improve our pricing or specifications.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Rejection *</label>
            <textarea
              required
              rows={3}
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              placeholder="e.g. Budget constraints, adjusted timelines, specification changes..."
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRejectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={!!actionLoading}
            >
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

