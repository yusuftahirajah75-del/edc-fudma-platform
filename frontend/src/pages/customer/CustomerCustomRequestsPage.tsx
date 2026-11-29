import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customRequestsService } from '../../services/customRequests.service';
import { CustomOrderRequest } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { Layers, ArrowRight, FileText } from 'lucide-react';

export const CustomerCustomRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<CustomOrderRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await customRequestsService.getAll();
        if (res.success && res.data) {
          setRequests(res.data);
        }
      } catch (err) {
        console.error('Error fetching custom requests:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'QUOTATION_ISSUED':
        return <Badge variant="gold">Quotation Issued</Badge>;
      case 'ACCEPTED':
        return <Badge variant="success">Accepted</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">Rejected</Badge>;
      case 'UNDER_REVIEW':
        return <Badge variant="info">Under Review</Badge>;
      default:
        return <Badge variant="default">Pending Review</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            Custom Order Requests
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Bespoke tailoring, celebration cakes, banners, and personalized goods requests.
          </p>
        </div>

        <Link to="/custom-orders">
          <Button size="sm" variant="primary">
            Submit New Request
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading custom requests..." />
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map(req => (
            <div
              key={req.id}
              className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-slate-900">
                    {req.referenceNumber}
                  </span>
                  {getStatusBadge(req.status)}
                  <span className="text-[11px] text-slate-400">
                    • {formatDateTime(req.createdAt)}
                  </span>
                </div>

                <Badge variant="gold" size="sm">
                  {req.unit?.name || 'EDC Unit'}
                </Badge>
              </div>

              <div>
                <h3 className="font-bold text-sm text-slate-900 font-heading">{req.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{req.description}</p>
              </div>

              {/* Technical specs summary */}
              {req.specifications && Object.keys(req.specifications).length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 text-[11px] text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                  {Object.entries(req.specifications).map(([key, val]) => (
                    <span key={key}>
                      <strong className="text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</strong>{' '}
                      {String(val)}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex justify-between items-center text-xs">
                <span className="text-slate-500">
                  Quantity: <strong>{req.quantity}</strong>
                </span>

                {req.status === 'QUOTATION_ISSUED' && (
                  <Link to="/customer/quotations">
                    <Button size="sm" variant="secondary" rightIcon={<FileText className="w-3.5 h-3.5" />}>
                      Review Quotation
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Layers className="w-8 h-8 text-slate-400" />}
          title="No custom requests found"
          description="Have specific measurements or custom requirements? Submit a request to receive an official quote."
          actionLabel="Submit Custom Request"
          actionHref="/custom-orders"
        />
      )}
    </div>
  );
};

