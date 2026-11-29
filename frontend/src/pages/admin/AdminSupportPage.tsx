import React, { useEffect, useState } from 'react';
import { supportService } from '../../services/support.service';
import { SupportTicket } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Alert } from '../../components/Alert';
import { LifeBuoy, Send, CheckCircle2 } from 'lucide-react';

export const AdminSupportPage: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  const [replyMessage, setReplyMessage] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      const res = await supportService.getAll({ limit: 100 });
      if (res.success && res.data) setTickets(res.data);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyMessage.trim()) return;
    setReplyLoading(true);
    try {
      const res = await supportService.addMessage(selectedTicket.id, {
        message: replyMessage.trim(),
      });
      if (res.success) {
        setReplyMessage('');
        const updated = await supportService.getById(selectedTicket.id);
        if (updated.success && updated.data) setSelectedTicket(updated.data);
      }
    } catch (err: any) {
      console.error('Failed to send staff reply:', err);
    } finally {
      setReplyLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: any) => {
    if (!selectedTicket) return;
    setStatusLoading(true);
    try {
      const res = await supportService.updateStatus(selectedTicket.id, newStatus);
      if (res.success) {
        setAlertSuccess(`Ticket status updated to ${newStatus}.`);
        const updated = await supportService.getById(selectedTicket.id);
        if (updated.success && updated.data) setSelectedTicket(updated.data);
        fetchTickets();
      }
    } catch (err: any) {
      console.error('Failed to update ticket status:', err);
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
          Customer Support & Inquiries Helpdesk
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Respond to student inquiries, sizing assistance, and client order questions.
        </p>
      </div>

      {alertSuccess && <Alert type="success">{alertSuccess}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets Queue */}
        <div className="lg:col-span-1 space-y-3">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="md" label="Loading support queue..." />
            </div>
          ) : tickets.length > 0 ? (
            tickets.map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  selectedTicket?.id === t.id
                    ? 'border-fudma-green-700 bg-white shadow-md ring-2 ring-fudma-green-700/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs font-bold text-slate-800">
                    {t.ticketNumber}
                  </span>
                  <Badge
                    variant={
                      t.status === 'RESOLVED' || t.status === 'CLOSED'
                        ? 'success'
                        : t.status === 'IN_PROGRESS'
                        ? 'info'
                        : 'warning'
                    }
                    size="sm"
                  >
                    {t.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <h4 className="text-xs font-bold text-slate-900 truncate font-heading">{t.subject}</h4>
                <div className="flex justify-between text-[11px] text-slate-400 mt-2">
                  <span>{t.user?.fullName}</span>
                  <span>{formatDateTime(t.createdAt)}</span>
                </div>
              </button>
            ))
          ) : (
            <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
              No active customer tickets in queue.
            </div>
          )}
        </div>

        {/* Selected Ticket Thread & Actions */}
        <div className="lg:col-span-2">
          {selectedTicket ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {selectedTicket.ticketNumber}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-heading mt-0.5">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Client: <strong>{selectedTicket.user?.fullName}</strong> ({selectedTicket.user?.email} / {selectedTicket.user?.phoneNumber})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedTicket.status}
                    onChange={e => handleStatusChange(e.target.value)}
                    disabled={statusLoading}
                    className="text-xs rounded-xl border border-slate-300 px-3 py-1.5 bg-white font-semibold"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="WAITING_ON_CUSTOMER">WAITING ON CUSTOMER</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              {/* Thread Messages */}
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {selectedTicket.messages?.map(m => {
                  const isStaff = m.senderType === 'STAFF';
                  return (
                    <div
                      key={m.id}
                      className={`p-4 rounded-2xl text-xs space-y-1 ${
                        isStaff
                          ? 'bg-fudma-green-50 border border-fudma-green-100 ml-6'
                          : 'bg-slate-50 border border-slate-100 mr-6'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={`font-bold ${isStaff ? 'text-fudma-green-800' : 'text-slate-800'}`}>
                          {isStaff ? 'Staff Response' : selectedTicket.user?.fullName}
                        </span>
                        <span className="text-slate-400">{formatDateTime(m.createdAt)}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{m.message}</p>
                    </div>
                  );
                })}
              </div>

              {/* Staff Reply Box */}
              <form onSubmit={handleSendReply} className="pt-4 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Type official reply to customer..."
                  value={replyMessage}
                  onChange={e => setReplyMessage(e.target.value)}
                  className="flex-1 text-xs rounded-xl border border-slate-300 px-3 py-2.5"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={replyLoading}
                  leftIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Reply
                </Button>
              </form>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
              Select a customer ticket to respond or update status.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

