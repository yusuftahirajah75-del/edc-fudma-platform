import React, { useEffect, useState } from 'react';
import { customRequestsService } from '../../services/customRequests.service';
import { CustomOrderRequest } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Spinner } from '../../components/Spinner';
import { Alert } from '../../components/Alert';

export const AdminCustomRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<CustomOrderRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      const res = await customRequestsService.getAll({ limit: 100 });
      if (res.success && res.data) setRequests(res.data);
    } catch (err) {
      console.error('Failed to load custom requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleQuickReview = async (
    reqId: string,
    status: 'UNDER_REVIEW' | 'QUOTATION_ISSUED' | 'REJECTED'
  ) => {
    setUpdatingId(reqId);
    setSuccess(null);
    setError(null);
    try {
      const res = await customRequestsService.review(reqId, {
        status,
        staffNotes: `Status updated to ${status.replace(/_/g, ' ')} by Unit Manager`,
      });
      if (res.success) {
        setRequests((prev) =>
          prev.map((r) => (r.id === reqId ? { ...r, status: status as any } : r))
        );
        setSuccess(`Custom request updated to ${status.replace(/_/g, ' ')}.`);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update custom request.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Custom Order Requests (1-Click Review)
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          View customer specifications across our 4 units and update request status in one click.
        </p>
      </div>

      {success && <Alert type="success">{success}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" label="Loading custom requests..." />
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500">
          No custom requests submitted yet.
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/80 bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Unit</th>
                  <th className="py-3.5 px-4">Request Details</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">1-Click Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-slate-900 block">
                        {(req as any).requestNumber || req.referenceNumber}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(req.createdAt)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900 block">
                        {req.user?.fullName || 'Customer'}
                      </span>
                      <span className="text-[11px] text-slate-400">{req.user?.phoneNumber}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant="gold" size="sm">
                        {req.unit?.name || 'EDC Unit'}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="font-bold text-slate-900 block">{req.title}</span>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {req.description}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          req.status === 'ACCEPTED' || req.status === 'QUOTATION_ISSUED'
                            ? 'success'
                            : req.status === 'REJECTED'
                            ? 'danger'
                            : 'gold'
                        }
                        size="sm"
                      >
                        {req.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <select
                        disabled={updatingId === req.id}
                        value={
                          ['UNDER_REVIEW', 'QUOTATION_ISSUED', 'REJECTED'].includes(req.status)
                            ? req.status
                            : 'UNDER_REVIEW'
                        }
                        onChange={(e) => handleQuickReview(req.id, e.target.value as any)}
                        className="text-xs font-bold rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-slate-800 hover:border-fudma-green-600 focus:outline-none focus:ring-2 focus:ring-fudma-green-500 cursor-pointer"
                      >
                        <option value="UNDER_REVIEW">Under Review</option>
                        <option value="QUOTATION_ISSUED">Approved / Quoted</option>
                        <option value="REJECTED">Declined</option>
                      </select>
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
