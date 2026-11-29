import React, { useEffect, useState } from 'react';
import { supportService } from '../../services/support.service';
import { SupportTicket } from '../../types';
import { formatDateTime } from '../../lib/utils';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { Modal } from '../../components/Modal';
import { Alert } from '../../components/Alert';
import { EmptyState } from '../../components/EmptyState';
import { LifeBuoy, Plus, Send, MessageSquare } from 'lucide-react';

export const CustomerSupportPage: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  // New Ticket Modal
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('ORDER_INQUIRY');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [message, setMessage] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Reply message state
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await supportService.getAll();
      if (res.success && res.data) {
        setTickets(res.data);
      }
    } catch (err) {
      console.error('Error fetching support tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      const res = await supportService.create({
        subject,
        category,
        priority,
        message,
      });
      if (res.success && res.data) {
        setNewModalOpen(false);
        setSubject('');
        setMessage('');
        fetchTickets();
      }
    } catch (err: any) {
      console.error('Failed to create support ticket:', err);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setReplyLoading(true);
    try {
      const res = await supportService.addMessage(selectedTicket.id, {
        message: replyText.trim(),
      });
      if (res.success && res.data) {
        // Refresh ticket thread
        const updated = await supportService.getById(selectedTicket.id);
        if (updated.success && updated.data) {
          setSelectedTicket(updated.data);
        }
        setReplyText('');
      }
    } catch (err: any) {
      console.error('Failed to send reply:', err);
    } finally {
      setReplyLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            Customer Support & Assistance
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit inquiries, request modifications, or resolve order queries with EDC staff.
          </p>
        </div>

        <Button
          size="sm"
          variant="primary"
          onClick={() => setNewModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Open Support Ticket
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket List */}
        <div className="lg:col-span-1 space-y-3">
          {loading ? (
            <div className="py-12 flex justify-center">
              <Spinner size="md" label="Loading tickets..." />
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
                  <Badge variant="gold" size="sm">
                    {t.ticketNumber}
                  </Badge>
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
                <p className="text-[11px] text-slate-400 mt-1">{formatDateTime(t.createdAt)}</p>
              </button>
            ))
          ) : (
            <EmptyState
              icon={<LifeBuoy className="w-8 h-8 text-slate-400" />}
              title="No tickets yet"
              description="Need help with an order? Open a ticket above."
            />
          )}
        </div>

        {/* Selected Ticket Thread */}
        <div className="lg:col-span-2">
          {selectedTicket ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {selectedTicket.ticketNumber}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 font-heading mt-0.5">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-xs text-slate-500">Category: {selectedTicket.category}</p>
                </div>
                <Badge variant="gold" size="md">
                  {selectedTicket.priority} Priority
                </Badge>
              </div>

              {/* Messages Thread */}
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {selectedTicket.messages?.map(m => {
                  const isStaff = m.senderType === 'STAFF';
                  return (
                    <div
                      key={m.id}
                      className={`p-4 rounded-2xl text-xs space-y-1 ${
                        isStaff
                          ? 'bg-fudma-green-50 border border-fudma-green-100 ml-6 text-slate-800'
                          : 'bg-slate-50 border border-slate-100 mr-6 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={`font-bold ${isStaff ? 'text-fudma-green-800' : 'text-slate-700'}`}>
                          {isStaff ? 'EDC Support Team' : 'You'}
                        </span>
                        <span className="text-slate-400">{formatDateTime(m.createdAt)}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{m.message}</p>
                    </div>
                  );
                })}
              </div>

              {/* Reply Box */}
              {selectedTicket.status !== 'CLOSED' && (
                <form onSubmit={handleSendReply} className="pt-4 border-t border-slate-100 flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Type your response or update..."
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    className="flex-1 text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
                  />
                  <Button type="submit" variant="primary" size="sm" isLoading={replyLoading} leftIcon={<Send className="w-3.5 h-3.5" />}>
                    Reply
                  </Button>
                </form>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 text-xs">
              Select a support ticket from the left to view the correspondence thread.
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      <Modal
        isOpen={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Open Support Ticket"
        description="EDC staff will review your request and reply directly."
      >
        <form onSubmit={handleCreateTicket} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Subject *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Inquiry regarding Lab Coat measurements"
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="ORDER_INQUIRY">Order Inquiry</option>
                <option value="PAYMENT_ISSUE">Payment / Invoicing</option>
                <option value="MEASUREMENT_CHANGE">Measurement / Fitting Modification</option>
                <option value="PROOF_FEEDBACK">Design Proof Feedback</option>
                <option value="GENERAL">General Support</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Message *</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Please explain the details of your request..."
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNewModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={createLoading}>
              Create Ticket
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

