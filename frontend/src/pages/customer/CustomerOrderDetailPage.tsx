import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersService } from '../../services/orders.service';
import { paymentsService } from '../../services/payments.service';
import { productionService } from '../../services/production.service';
import { Order } from '../../types';
import { formatNGN, formatDateTime, getOrderStatusBadgeVariant } from '../../lib/utils';
import {
  getProductPrimaryImage,
  getProductImageAlt,
  handleImageError,
  getUnitFallbackImage
} from '../../lib/productImages';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Alert } from '../../components/Alert';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Building,
  ShieldCheck,
  FileCheck,
  MapPin,
  Package,
} from 'lucide-react';

export const CustomerOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Design Proof Review State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProofId, setSelectedProofId] = useState<string | null>(null);
  const [proofFeedback, setProofFeedback] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'CHANGES_REQUESTED'>('APPROVED');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  // Payment loading
  const [payLoading, setPayLoading] = useState(false);

  const fetchOrder = async () => {
    if (!id) return;
    try {
      const res = await ordersService.getById(id);
      if (res.success && res.data) {
        setOrder(res.data);
      } else {
        setError('Order could not be found');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Error loading order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleOnlinePayment = async () => {
    if (!order) return;
    setPayLoading(true);
    try {
      const res = await paymentsService.initialize({
        orderId: order.id,
        paymentMethod: 'PAYSTACK',
      });
      if (res.success && res.data?.authorizationUrl) {
        window.location.href = res.data.authorizationUrl;
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment initialization failed.');
    } finally {
      setPayLoading(false);
    }
  };

  const handleReviewProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProofId) return;
    setReviewLoading(true);
    try {
      const res = await productionService.reviewProof(selectedProofId, {
        status: reviewStatus,
        feedback: proofFeedback,
      });
      if (res.success) {
        setReviewSuccess(
          reviewStatus === 'APPROVED'
            ? 'Proof approved! Production will now proceed.'
            : 'Changes requested! Workshop notified.'
        );
        setTimeout(() => {
          setReviewModalOpen(false);
          setReviewSuccess(null);
          fetchOrder();
        }, 1500);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update proof review.');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" label="Loading order details..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="py-12 max-w-lg mx-auto">
        <Alert type="error">{error || 'Order not found'}</Alert>
        <div className="mt-4">
          <Link to="/customer/orders">
            <Button variant="outline">Back to My Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top back link */}
      <Link
        to="/customer/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Orders List</span>
      </Link>

      {/* Header Card */}
      <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Official Order Reference
            </span>
            <h1 className="text-xl sm:text-2xl font-black font-mono text-slate-900 mt-0.5">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-slate-500 mt-1">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div>
            <Badge variant={getOrderStatusBadgeVariant(order.status) as any} size="md">
              {order.status.replace(/_/g, ' ')}
            </Badge>
          </div>
        </div>

        {/* Fulfillment and Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Fulfillment Type</span>
            <span className="font-bold text-slate-800">
              {order.fulfillmentType.replace(/_/g, ' ')}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block font-medium">Pickup / Delivery Point</span>
            <span className="font-bold text-slate-800">
              {order.deliveryAddress || 'Sports Complex Take Off Campus'}
            </span>
          </div>

          <div>
            <span className="text-slate-400 block font-medium">Recipient Details</span>
            <span className="font-bold text-slate-800">
              {order.deliveryRecipientName || order.user?.fullName} (
              {order.deliveryRecipientPhone || order.user?.phoneNumber})
            </span>
          </div>
        </div>
      </div>

      {/* Awaiting Payment Banner if applicable */}
      {order.status === 'AWAITING_PAYMENT' && (
        <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 space-y-4">
          <div className="flex items-center gap-3">
            <CreditCard className="w-6 h-6 text-amber-700" />
            <div>
              <h3 className="font-bold text-sm text-amber-900">
                Payment Pending: {formatNGN(order.totalAmount)}
              </h3>
              <p className="text-xs text-amber-800">
                Production commences immediately once payment is verified.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleOnlinePayment}
              isLoading={payLoading}
              leftIcon={<CreditCard className="w-4 h-4" />}
            >
              Pay Now with Paystack
            </Button>
            <Link to={`/track-order?orderNumber=${order.orderNumber}`}>
              <Button variant="outline" size="sm">
                View Public Tracking Page
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Itemized Products Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold font-heading text-slate-900">Itemized Purchases</h2>

        <div className="divide-y divide-slate-100">
          {order.items?.map(item => (
            <div key={item.id} className="py-3 flex items-center justify-between text-xs gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getProductPrimaryImage(item.product)}
                  alt={getProductImageAlt(item.product)}
                  onError={(e) => handleImageError(e, getUnitFallbackImage(item.product?.unit?.code))}
                  className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-slate-200 bg-slate-50"
                />
                <div>
                  <span className="font-bold text-slate-900 block">{item.product?.name || 'Item'}</span>
                  {item.variant && (
                    <span className="text-slate-500 text-[11px]">Variant: {item.variant.name}</span>
                  )}
                  {item.customizationNotes && (
                    <p className="text-[11px] text-slate-500 italic mt-0.5">
                      Note: "{item.customizationNotes}"
                    </p>
                  )}
                  <span className="text-slate-400 block text-[11px]">
                    Qty: {item.quantity} × {formatNGN(item.unitPrice)}
                  </span>
                </div>
              </div>
              <span className="font-bold text-slate-900 flex-shrink-0">{formatNGN(item.subtotal)}</span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs text-right">
          <div className="flex justify-between sm:justify-end gap-8 text-slate-500">
            <span>Subtotal:</span>
            <span className="font-semibold text-slate-800">{formatNGN(order.subtotalAmount)}</span>
          </div>
          <div className="flex justify-between sm:justify-end gap-8 text-slate-500">
            <span>Delivery Fee:</span>
            <span className="font-semibold text-slate-800">{formatNGN(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between sm:justify-end gap-8 text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
            <span>Total Paid / Payable:</span>
            <span className="text-fudma-green-800 font-black">{formatNGN(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Design Proof Review if applicable */}
      {order.designProofs && order.designProofs.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-fudma-blue" />
            <span>Design Proofs & Artwork Approval</span>
          </h2>
          <p className="text-xs text-slate-500">
            Review design proofs uploaded by EDC workshop staff before final production and printing.
          </p>

          <div className="space-y-3">
            {order.designProofs.map(proof => (
              <div
                key={proof.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">Version {proof.version}</span>
                    <Badge
                      variant={
                        proof.status === 'APPROVED'
                          ? 'success'
                          : proof.status === 'REJECTED'
                          ? 'danger'
                          : 'warning'
                      }
                      size="sm"
                    >
                      {proof.status}
                    </Badge>
                  </div>
                  {proof.notes && <p className="text-slate-600 mt-1">{proof.notes}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <a href={proof.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      Inspect Proof
                    </Button>
                  </a>
                  {proof.status === 'PENDING_APPROVAL' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedProofId(proof.id);
                        setReviewModalOpen(true);
                      }}
                    >
                      Review & Approve
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Production Updates Timeline */}
      {order.productionUpdates && order.productionUpdates.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold font-heading text-slate-900">
            Workshop Production Log
          </h2>

          <div className="space-y-3">
            {order.productionUpdates.map(u => (
              <div
                key={u.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-900">{u.stage}</span>
                  <span className="text-slate-400 text-[10px]">{formatDateTime(u.createdAt)}</span>
                </div>
                <p className="text-slate-600">{u.description}</p>
                <div className="pt-1 flex items-center gap-2">
                  <div className="flex-1 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-fudma-green-700 h-full rounded-full"
                      style={{ width: `${u.progressPercentage}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700">{u.progressPercentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review Proof Modal */}
      <Modal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title="Review Workshop Design Proof"
      >
        <form onSubmit={handleReviewProofSubmit} className="space-y-4">
          {reviewSuccess && <Alert type="success">{reviewSuccess}</Alert>}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Your Decision *</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setReviewStatus('APPROVED')}
                className={`p-3 rounded-xl border text-xs font-bold transition ${
                  reviewStatus === 'APPROVED'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                ✓ Approve Proof for Production
              </button>

              <button
                type="button"
                onClick={() => setReviewStatus('CHANGES_REQUESTED')}
                className={`p-3 rounded-xl border text-xs font-bold transition ${
                  reviewStatus === 'CHANGES_REQUESTED'
                    ? 'border-amber-600 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                ✎ Request Adjustments
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Feedback / Modification Notes
            </label>
            <textarea
              rows={3}
              value={proofFeedback}
              onChange={e => setProofFeedback(e.target.value)}
              placeholder="e.g. Please correct spelling of Faculty, increase font size..."
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReviewModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={reviewLoading}>
              Submit Decision
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

