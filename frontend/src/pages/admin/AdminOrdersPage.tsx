import React, { useEffect, useState } from 'react';
import { ordersService } from '../../services/orders.service';
import { unitsService } from '../../services/units.service';
import { Order, Unit } from '../../types';
import { formatNGN, formatDateTime, getOrderStatusBadgeVariant } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Spinner } from '../../components/Spinner';
import { Alert } from '../../components/Alert';
import { CheckCircle2 } from 'lucide-react';

const QUICK_STATUS_OPTIONS = [
  { value: 'AWAITING_PAYMENT', label: 'Awaiting Payment' },
  { value: 'PAID', label: 'Paid' },
  { value: 'PROCESSING', label: 'Processing / Preparing' },
  { value: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);
  const [alertError, setAlertError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const [ordRes, unitRes] = await Promise.all([
        ordersService.getAll({
          unitId: selectedUnit || undefined,
          status: selectedStatus || undefined,
          limit: 50,
        }),
        unitsService.getAll(),
      ]);
      if (ordRes.success && ordRes.data) setOrders(ordRes.data);
      if (unitRes.success && unitRes.data) setUnits(unitRes.data);
    } catch (err) {
      console.error('Failed to fetch admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [selectedUnit, selectedStatus]);

  const handleQuickStatusChange = async (orderId: string, orderNumber: string, newStatus: string) => {
    setUpdatingOrderId(orderId);
    setAlertError(null);
    setAlertSuccess(null);
    try {
      const res = await ordersService.updateStatus(orderId, {
        status: newStatus,
        reason: `Quick status update to ${newStatus}`,
      });
      if (res.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as any } : o))
        );
        setAlertSuccess(`Order ${orderNumber} updated to ${newStatus.replace(/_/g, ' ')}.`);
      }
    } catch (err: any) {
      setAlertError(err.response?.data?.message || 'Could not update order status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            Orders Management (1-Click Status)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Change any order's status directly from the dropdown below — no extra forms or modals needed.
          </p>
        </div>
      </div>

      {alertSuccess && <Alert type="success">{alertSuccess}</Alert>}
      {alertError && <Alert type="error">{alertError}</Alert>}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={selectedUnit}
          onChange={(e) => setSelectedUnit(e.target.value)}
          className="text-xs font-semibold rounded-xl border border-slate-300 px-3.5 py-2 bg-white shadow-sm"
        >
          <option value="">All 4 Business Units</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="text-xs font-semibold rounded-xl border border-slate-300 px-3.5 py-2 bg-white shadow-sm"
        >
          <option value="">All Order Statuses</option>
          {QUICK_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading orders..." />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
          No orders match the current filter.
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/80 bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-4">Fulfillment</th>
                  <th className="py-3.5 px-4 text-right">1-Click Status Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-slate-900 block">
                        {order.orderNumber}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900 block">
                        {order.user?.fullName || 'Customer'}
                      </span>
                      <span className="text-[11px] text-slate-400">{order.user?.phoneNumber}</span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-fudma-green-800">
                      {formatNGN(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={getOrderStatusBadgeVariant(order.status) as any} size="sm">
                        {order.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {order.fulfillmentType.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <select
                          disabled={updatingOrderId === order.id}
                          value={order.status}
                          onChange={(e) =>
                            handleQuickStatusChange(order.id, order.orderNumber, e.target.value)
                          }
                          className="text-xs font-bold rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-slate-800 hover:border-fudma-green-600 focus:outline-none focus:ring-2 focus:ring-fudma-green-500 cursor-pointer disabled:opacity-50"
                        >
                          {QUICK_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {updatingOrderId === order.id && (
                          <span className="text-[11px] text-fudma-green-700 font-semibold animate-pulse">
                            Saving...
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
