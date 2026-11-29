import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersService } from '../../services/orders.service';
import { customRequestsService } from '../../services/customRequests.service';
import { quotationsService } from '../../services/quotations.service';
import { useAuth } from '../../features/auth/AuthContext';
import { Order, CustomOrderRequest, Quotation } from '../../types';
import { formatNGN, formatDateTime, getOrderStatusBadgeVariant } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import {
  ShoppingBag,
  Layers,
  FileText,
  Clock,
  ArrowRight,
  PackageCheck,
  Calendar,
  AlertCircle,
} from 'lucide-react';

export const CustomerDashboardOverview: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customRequests, setCustomRequests] = useState<CustomOrderRequest[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [ordersRes, requestsRes, quotesRes] = await Promise.all([
          ordersService.getAll({ limit: 5 }),
          customRequestsService.getAll({ limit: 5 }),
          quotationsService.getAll({ limit: 5 }),
        ]);

        if (ordersRes.success && ordersRes.data) setOrders(ordersRes.data);
        if (requestsRes.success && requestsRes.data) setCustomRequests(requestsRes.data);
        if (quotesRes.success && quotesRes.data) setQuotations(quotesRes.data);
      } catch (err) {
        console.error('Error fetching customer portal data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" label="Loading customer overview..." />
      </div>
    );
  }

  const pendingQuotes = quotations.filter(q => q.status === 'PENDING');
  const inProductionOrders = orders.filter(o => o.status === 'IN_PRODUCTION' || o.status === 'PAID');

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-fudma-green-950 via-fudma-green-900 to-fudma-green-950 text-white p-6 sm:p-8 shadow-md">
        <span className="text-xs font-bold text-fudma-gold uppercase tracking-wider">
          Student & Customer Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-black font-heading mt-1">
          Welcome back, {user?.fullName}!
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-200 max-w-xl">
          Track production progress, review official quotations, and manage your EDC FUDMA orders.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/products">
            <Button variant="secondary" size="sm">
              Shop Marketplace
            </Button>
          </Link>
          <Link to="/custom-orders">
            <Button variant="gold-outline" size="sm">
              New Custom Order
            </Button>
          </Link>
        </div>
      </div>

      {/* Pending Quotes Alert */}
      {pendingQuotes.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-700 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-xs text-amber-900">
                You have {pendingQuotes.length} pending quotation{pendingQuotes.length === 1 ? '' : 's'} awaiting your review
              </h3>
              <p className="text-[11px] text-amber-800">
                Review line items and pricing to accept and start production.
              </p>
            </div>
          </div>
          <Link to="/customer/quotations">
            <Button variant="secondary" size="sm">
              Review Quotations
            </Button>
          </Link>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-fudma-green-800" />
          </div>
          <span className="text-2xl font-black font-heading text-slate-900">{orders.length}</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">In Production</span>
            <Clock className="w-4 h-4 text-fudma-gold-dark" />
          </div>
          <span className="text-2xl font-black font-heading text-fudma-green-800">
            {inProductionOrders.length}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Custom Requests</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-2xl font-black font-heading text-slate-900">
            {customRequests.length}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Quotations</span>
            <FileText className="w-4 h-4 text-purple-600" />
          </div>
          <span className="text-2xl font-black font-heading text-slate-900">
            {quotations.length}
          </span>
        </div>
      </div>

      {/* Recent Orders List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold font-heading text-slate-900">
            Recent Purchases & Orders
          </h2>
          <Link
            to="/customer/orders"
            className="text-xs font-bold text-fudma-green-800 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {orders.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {orders.map(order => (
              <div
                key={order.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
                    <Badge variant={getOrderStatusBadgeVariant(order.status) as any} size="sm">
                      {order.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    {formatDateTime(order.createdAt)} • {order.items?.length || 1} items
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-bold text-fudma-green-800 font-heading text-sm">
                    {formatNGN(order.totalAmount)}
                  </span>
                  <Link to={`/customer/orders/${order.id}`}>
                    <Button size="sm" variant="outline">
                      Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-4">No recent orders yet.</p>
        )}
      </div>
    </div>
  );
};

