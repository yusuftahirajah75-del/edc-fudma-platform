import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersService } from '../../services/orders.service';
import { Order } from '../../types';
import { formatNGN, formatDateTime, getOrderStatusBadgeVariant } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export const CustomerOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const res = await ordersService.getAll({
          status: selectedStatus === 'ALL' ? undefined : selectedStatus,
        });
        if (res.success && res.data) {
          setOrders(res.data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [selectedStatus]);

  const statuses = [
    { label: 'All Orders', value: 'ALL' },
    { label: 'Awaiting Payment', value: 'AWAITING_PAYMENT' },
    { label: 'Paid', value: 'PAID' },
    { label: 'In Production', value: 'IN_PRODUCTION' },
    { label: 'Ready for Pickup', value: 'READY_FOR_PICKUP' },
    { label: 'Completed', value: 'COMPLETED' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            My Orders & Receipts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View full order histories, digital payment receipts, and production status.
          </p>
        </div>

        <Link to="/products">
          <Button size="sm" variant="primary">
            New Purchase
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-200">
        {statuses.map(st => (
          <button
            key={st.value}
            onClick={() => setSelectedStatus(st.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              selectedStatus === st.value
                ? 'bg-fudma-green-800 text-white'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading orders..." />
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-3">
          {orders.map(order => (
            <div
              key={order.id}
              className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-slate-900">
                    {order.orderNumber}
                  </span>
                  <Badge variant={getOrderStatusBadgeVariant(order.status) as any} size="sm">
                    {order.status.replace(/_/g, ' ')}
                  </Badge>
                  <span className="text-[11px] text-slate-400">
                    • {formatDateTime(order.createdAt)}
                  </span>
                </div>

                <p className="text-xs text-slate-600">
                  Fulfillment: <strong>{order.fulfillmentType.replace(/_/g, ' ')}</strong>
                  {order.deliveryAddress && ` • ${order.deliveryAddress}`}
                </p>

                <div className="flex gap-1 text-[11px] text-slate-500 pt-1">
                  <span>
                    {order.items?.map(i => `${i.quantity}x ${i.product?.name}`).join(', ') ||
                      'Itemized Products'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4 self-end sm:self-center">
                <span className="text-base font-black text-fudma-green-800 font-heading">
                  {formatNGN(order.totalAmount)}
                </span>
                <Link to={`/customer/orders/${order.id}`}>
                  <Button size="sm" variant="outline" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                    View Order
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<ShoppingBag className="w-8 h-8 text-slate-400" />}
          title="No orders found"
          description="You haven't placed any orders in this category yet."
          actionLabel="Explore Products"
          actionHref="/products"
        />
      )}
    </div>
  );
};

