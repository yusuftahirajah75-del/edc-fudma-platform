import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsService } from '../../services/analytics.service';
import { ordersService } from '../../services/orders.service';
import { AnalyticsOverview, UnitRevenue, Order } from '../../types';
import { formatNGN, formatDateTime, getOrderStatusBadgeVariant } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import {
  TrendingUp,
  ShoppingBag,
  Clock,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const AdminDashboardOverview: React.FC = () => {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [unitRevenues, setUnitRevenues] = useState<UnitRevenue[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [overviewRes, revenueRes, ordersRes] = await Promise.all([
          analyticsService.getOverview(),
          analyticsService.getRevenueByUnit(),
          ordersService.getAll({ limit: 6 }),
        ]);

        if (overviewRes.success && overviewRes.data) setOverview(overviewRes.data);
        if (revenueRes.success && revenueRes.data) setUnitRevenues(revenueRes.data);
        if (ordersRes.success && ordersRes.data) setRecentOrders(ordersRes.data);
      } catch (err) {
        console.error('Error fetching admin dashboard overview:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Spinner size="lg" label="Loading Version 1.0 operations overview..." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Verified Revenue</span>
            <TrendingUp className="w-5 h-5 text-fudma-green-800" />
          </div>
          <span className="text-2xl font-black font-heading text-fudma-green-800">
            {formatNGN(overview?.totalRevenue || 0)}
          </span>
          <p className="text-[11px] text-slate-400 mt-1">Confirmed payments to date</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="w-5 h-5 text-blue-600" />
          </div>
          <span className="text-2xl font-black font-heading text-slate-900">
            {overview?.totalOrders || 0}
          </span>
          <p className="text-[11px] text-slate-400 mt-1">
            {overview?.pendingOrders || 0} awaiting action
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Orders</span>
            <Clock className="w-5 h-5 text-fudma-gold-dark" />
          </div>
          <span className="text-2xl font-black font-heading text-amber-700">
            {overview?.inProductionOrders || 0}
          </span>
          <p className="text-[11px] text-slate-400 mt-1">Currently being prepared</p>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Custom Requests</span>
            <Layers className="w-5 h-5 text-purple-600" />
          </div>
          <span className="text-2xl font-black font-heading text-slate-900">
            {overview?.pendingCustomRequests || 0}
          </span>
          <p className="text-[11px] text-slate-400 mt-1">Pending unit review</p>
        </div>
      </div>

      {/* Four Business Units Breakdown */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold font-heading text-slate-900">
              Performance Across the 7 Official Business Units
            </h2>
            <p className="text-xs text-slate-500">
              Tailoring, Bakery, Hair Making, Printing, Passport, Shoes & Bags, and Bedding
            </p>
          </div>
          <Link to="/admin/units">
            <Button size="sm" variant="outline" className="rounded-xl">
              Manage 7 Units
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {unitRevenues.map((u) => (
            <div key={u.unitId} className="p-4 rounded-2xl border border-slate-200/70 bg-slate-50/70">
              <span className="text-[10px] font-bold text-fudma-green-700 uppercase tracking-wider">
                {u.unitCode}
              </span>
              <h3 className="font-bold text-sm text-slate-900 font-heading mt-0.5 truncate">
                {u.unitName}
              </h3>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-sm font-black text-fudma-green-800 font-heading">
                  {formatNGN(u.revenue)}
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">{u.orderCount} orders</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders Queue */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold font-heading text-slate-900">
            Recent Orders Queue
          </h2>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-fudma-green-800 hover:underline flex items-center gap-1"
          >
            <span>Manage All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {recentOrders.map((order) => (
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
                    <span className="text-slate-600 font-semibold truncate max-w-[160px]">
                      {order.user?.fullName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {formatDateTime(order.createdAt)} • {order.fulfillmentType.replace(/_/g, ' ')}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <span className="font-black text-fudma-green-800 font-heading text-sm">
                    {formatNGN(order.totalAmount)}
                  </span>
                  <Link to="/admin/orders">
                    <Button size="sm" variant="outline" className="rounded-xl">
                      Update Status
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-4">No orders in queue yet.</p>
        )}
      </div>
    </div>
  );
};
