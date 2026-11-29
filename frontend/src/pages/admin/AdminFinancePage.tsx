import React, { useEffect, useState } from 'react';
import { paymentsService } from '../../services/payments.service';
import { ordersService } from '../../services/orders.service';
import { Order } from '../../types';
import { formatNGN, formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import { Alert } from '../../components/Alert';
import { Building, CheckCircle2, XCircle, FileText, ExternalLink } from 'lucide-react';

export const AdminFinancePage: React.FC = () => {
  const [ordersWithTransfers, setOrdersWithTransfers] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Verification modal
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null);
  const [verifyAction, setVerifyAction] = useState<'APPROVE' | 'REJECT'>('APPROVE');
  const [verifyNotes, setVerifyNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchFinanceQueue = async () => {
    try {
      // Find orders awaiting payment or with payment submitted
      const res = await ordersService.getAll({ limit: 100 });
      if (res.success && res.data) {
        // filter orders that have payments
        const filtered = res.data.filter(
          o => o.payments && o.payments.some(p => p.paymentMethod === 'BANK_TRANSFER')
        );
        setOrdersWithTransfers(filtered);
      }
    } catch (err) {
      console.error('Failed to load finance queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceQueue();
  }, []);

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaymentId) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await paymentsService.verifyBankTransfer({
        paymentId: selectedPaymentId,
        status: verifyAction,
        notes: verifyNotes || undefined,
      });

      if (res.success) {
        setSuccess(
          verifyAction === 'APPROVE'
            ? 'Bank transfer verified! Order status updated to PAID.'
            : 'Bank transfer rejected.'
        );
        setTimeout(() => {
          setVerifyModalOpen(false);
          setSuccess(null);
          setVerifyNotes('');
          fetchFinanceQueue();
        }, 1200);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Verification update failed.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Finance & Bank Transfer Verification
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Audited verification console for direct bank payments and institutional remittances.
        </p>
      </div>

      {success && <Alert type="success">{success}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading finance records..." />
        </div>
      ) : ordersWithTransfers.length > 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Order / Ref</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Transfer Remarks</th>
                <th className="py-3 px-4">Receipt</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ordersWithTransfers.map(order => {
                const transferPayment = order.payments?.find(
                  p => p.paymentMethod === 'BANK_TRANSFER'
                );
                if (!transferPayment) return null;

                return (
                  <tr key={order.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-900 block">{order.orderNumber}</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {transferPayment.paymentReference}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold text-slate-900 block">{order.user?.fullName}</span>
                      <span className="text-[11px] text-slate-400">{order.user?.phoneNumber}</span>
                    </td>
                    <td className="py-3 px-4 font-black text-fudma-green-800">
                      {formatNGN(transferPayment.amount)}
                    </td>
                    <td className="py-3 px-4 text-slate-700 max-w-xs truncate">
                      {transferPayment.bankTransferNotes || '—'}
                    </td>
                    <td className="py-3 px-4">
                      {transferPayment.bankTransferProofUrl ? (
                        <a
                          href={transferPayment.bankTransferProofUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-fudma-green-800 font-semibold hover:underline inline-flex items-center gap-1"
                        >
                          <span>Receipt</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          transferPayment.status === 'SUCCESS'
                            ? 'success'
                            : transferPayment.status === 'FAILED'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {transferPayment.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {transferPayment.status === 'SUBMITTED' ? (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            setSelectedPaymentId(transferPayment.id);
                            setVerifyModalOpen(true);
                          }}
                        >
                          Verify Payment
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">Reconciled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-12 rounded-2xl border border-slate-200 bg-white text-center max-w-md mx-auto space-y-2">
          <Building className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-sm">No Pending Bank Transfers</h3>
          <p className="text-xs text-slate-500">
            Bank transfers submitted by customers during checkout will appear here for audit review.
          </p>
        </div>
      )}

      {/* Verification Modal */}
      <Modal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title="Audit Bank Transfer Transaction"
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVerifyAction('APPROVE')}
              className={`p-3 rounded-xl border text-xs font-bold transition ${
                verifyAction === 'APPROVE'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                  : 'border-slate-200 text-slate-700'
              }`}
            >
              ✓ Confirm Received (Approve)
            </button>

            <button
              type="button"
              onClick={() => setVerifyAction('REJECT')}
              className={`p-3 rounded-xl border text-xs font-bold transition ${
                verifyAction === 'REJECT'
                  ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-500/20'
                  : 'border-slate-200 text-slate-700'
              }`}
            >
              ✕ Reject (Funds Not Found)
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Audit Notes / Bank Reference
            </label>
            <input
              type="text"
              value={verifyNotes}
              onChange={e => setVerifyNotes(e.target.value)}
              placeholder="e.g. Verified on EDC Zenith Bank statement Ref #992819"
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setVerifyModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={actionLoading}>
              Commit Verification
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

