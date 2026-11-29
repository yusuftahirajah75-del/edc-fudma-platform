import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ordersService } from '../services/orders.service';
import { OrderTrackingDetails } from '../types';
import { formatNGN, formatDateTime, getOrderStatusBadgeVariant } from '../lib/utils';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Alert } from '../components/Alert';
import { Spinner } from '../components/Spinner';
import {
  Search,
  PackageCheck,
  CheckCircle2,
  Clock,
  Truck,
  ShieldCheck,
  MapPin,
  Calendar,
  Layers,
} from 'lucide-react';

export const OrderTrackingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrderNumber = searchParams.get('orderNumber') || '';

  const [orderNumberInput, setOrderNumberInput] = useState(initialOrderNumber);
  const [trackingData, setTrackingData] = useState<OrderTrackingDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTracking = async (number: string) => {
    if (!number.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await ordersService.track(number.trim());
      if (res.success && res.data) {
        setTrackingData(res.data);
      } else {
        setError('Order not found. Please verify your order tracking number.');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || err.message || 'No active order matching this tracking number.'
      );
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      fetchTracking(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumberInput.trim()) return;
    setSearchParams({ orderNumber: orderNumberInput.trim() });
    fetchTracking(orderNumberInput.trim());
  };

  const getStageCompleted = (currentStatus: string, stage: string) => {
    const sequence = [
      'PENDING',
      'AWAITING_PAYMENT',
      'PAYMENT_SUBMITTED',
      'PAID',
      'IN_PRODUCTION',
      'READY_FOR_PICKUP',
      'COMPLETED',
    ];
    const currentIndex = sequence.indexOf(currentStatus);
    const stageIndex = sequence.indexOf(stage);
    return currentIndex >= stageIndex;
  };

  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
          Official Order Lookup
        </span>
        <h1 className="text-2xl sm:text-4xl font-black font-heading text-slate-900 mt-1">
          Live Production & Delivery Tracking
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-600">
          Track production progress, design proof status, and pickup readiness for your EDC orders.
        </p>
      </div>

      {/* Lookup Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Enter your order number (e.g. ORD-2026-XXXX)"
              value={orderNumberInput}
              onChange={e => setOrderNumberInput(e.target.value)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500 font-mono"
            />
          </div>
          <Button type="submit" variant="primary" size="md" isLoading={loading}>
            Track
          </Button>
        </form>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {loading && (
        <div className="py-12 flex justify-center">
          <Spinner size="lg" label="Retrieving live order tracking..." />
        </div>
      )}

      {/* Tracking Details View */}
      {trackingData && !loading && (
        <div className="space-y-6">
          {/* Order Header Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Order Tracking Number
                </span>
                <h2 className="text-xl sm:text-2xl font-black font-mono text-slate-900 mt-0.5">
                  {trackingData.orderNumber}
                </h2>
              </div>
              <div>
                <Badge variant={getOrderStatusBadgeVariant(trackingData.status) as any} size="md">
                  {trackingData.status.replace(/_/g, ' ')}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">Created On</span>
                <span className="font-semibold text-slate-800">
                  {formatDateTime(trackingData.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Total Amount</span>
                <span className="font-semibold text-fudma-green-800">
                  {formatNGN(trackingData.totalAmount)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Fulfillment Method</span>
                <span className="font-semibold text-slate-800">
                  {trackingData.fulfillmentType.replace(/_/g, ' ')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Items Count</span>
                <span className="font-semibold text-slate-800">{trackingData.itemsCount}</span>
              </div>
            </div>
          </div>

          {/* Visual Lifecycle Stages */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-heading mb-6">
              Production Lifecycle Progress
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 ${
                  getStageCompleted(trackingData.status, 'PENDING')
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-400'
                }`}
              >
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-xs font-bold">1. Order Placed</span>
              </div>

              <div
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 ${
                  getStageCompleted(trackingData.status, 'PAID')
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-400'
                }`}
              >
                <ShieldCheck className="w-6 h-6" />
                <span className="text-xs font-bold">2. Payment Verified</span>
              </div>

              <div
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 ${
                  getStageCompleted(trackingData.status, 'IN_PRODUCTION')
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-400'
                }`}
              >
                <Layers className="w-6 h-6" />
                <span className="text-xs font-bold">3. In Production</span>
              </div>

              <div
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 ${
                  getStageCompleted(trackingData.status, 'READY_FOR_PICKUP')
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 text-slate-400'
                }`}
              >
                <PackageCheck className="w-6 h-6" />
                <span className="text-xs font-bold">4. Ready for Collection</span>
              </div>
            </div>
          </div>

          {/* Live Production Updates Timeline */}
          {trackingData.productionUpdates && trackingData.productionUpdates.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 font-heading">
                Workshop Production Updates
              </h3>
              <div className="space-y-4">
                {trackingData.productionUpdates.map(u => (
                  <div key={u.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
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
                      <span className="text-[10px] font-bold text-slate-700">
                        {u.progressPercentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collection & Location Instructions */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-3 text-xs text-slate-700">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-fudma-gold" />
              <span>Official EDC Collection Point</span>
            </h4>
            <p>
              When your order status reaches <strong>"READY FOR PICKUP"</strong>, you can collect your items
              at the:
            </p>
            <p className="font-semibold text-slate-900">
              Sports Complex Take Off Campus, Federal University Dutsin-Ma, Dutsin-Ma
            </p>
            <p className="text-slate-500 text-[11px]">
              Present this tracking number <strong>{trackingData.orderNumber}</strong> or your receipt to the
              unit manager upon collection.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

