import React, { useState } from 'react';
import { MapPin, Phone, Mail, MessageCircle, Clock, ShieldCheck, Send } from 'lucide-react';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { supportService } from '../services/support.service';
import { useAuth } from '../features/auth/AuthContext';

export const ContactPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('GENERAL_ENQUIRY');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      // If unauthenticated, redirect or open mailto
      window.location.href = `mailto:edc@fudma.edu.ng?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(message)}`;
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await supportService.create({
        subject,
        category,
        message,
      });
      if (res.success) {
        setSuccess('Your support enquiry has been submitted! Our team will respond shortly.');
        setSubject('');
        setMessage('');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to submit enquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
          Official Help & Information
        </span>
        <h1 className="text-3xl sm:text-4xl font-black font-heading text-slate-900 mt-1">
          Contact EDC FUDMA
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          Reach our administrative officers, unit managers, or visit our central production facility on campus.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left: Official Contact Details */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold font-heading text-slate-900 border-b border-slate-100 pb-3">
              Official Institutional Headquarters
            </h2>

            <div className="space-y-4 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-fudma-gold/20 text-fudma-green-950 flex-shrink-0">
                  <MapPin className="w-5 h-5 text-fudma-green-800" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-xs">Physical Address</h3>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    Sports Complex Take Off Campus, Federal University Dutsin-Ma, Dutsin-Ma, Katsina State, Nigeria
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-fudma-gold/20 text-fudma-green-950 flex-shrink-0">
                  <Phone className="w-5 h-5 text-fudma-green-800" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-xs">Official Hotlines</h3>
                  <p className="text-slate-600 mt-0.5">
                    <strong>+234 803 695 2915</strong> (Call / WhatsApp)
                  </p>
                  <p className="text-slate-600">
                    <strong>07040433707</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-fudma-gold/20 text-fudma-green-950 flex-shrink-0">
                  <Mail className="w-5 h-5 text-fudma-green-800" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-xs">Official Email Address</h3>
                  <a href="mailto:edc@fudma.edu.ng" className="text-fudma-green-800 hover:underline">
                    edc@fudma.edu.ng
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-fudma-gold/20 text-fudma-green-950 flex-shrink-0">
                  <Clock className="w-5 h-5 text-fudma-green-800" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-xs">Centre Operating Hours</h3>
                  <p className="text-slate-600 mt-0.5">Monday – Friday: 8:00 AM – 5:00 PM</p>
                  <p className="text-slate-600">Saturday: 9:00 AM – 2:00 PM (Bakery & Passport)</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <a
                href="https://wa.me/2348036952915?text=Hello%20EDC%20FUDMA,%20I%20have%20an%20enquiry"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full"
              >
                <Button variant="secondary" className="w-full" leftIcon={<MessageCircle className="w-4 h-4" />}>
                  Chat on WhatsApp (+234 803 695 2915)
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Interactive Enquiry Form */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <h2 className="text-base font-bold font-heading text-slate-900">
            Send an Official Message
          </h2>
          <p className="text-xs text-slate-500">
            Inquiries regarding bulk production, convocation regalia, departmental orders, or quotations.
          </p>

          {success && <Alert type="success">{success}</Alert>}
          {error && <Alert type="error">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Inquiry Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="GENERAL_ENQUIRY">General Inquiry</option>
                <option value="TAILORING">Tailoring & Lab Coat Order</option>
                <option value="BAKERY">Bakery & Event Cakes</option>
                <option value="PRINTING">Printing & Large Format Banners</option>
                <option value="PASSPORT">Passport Photography</option>
                <option value="SHOE_BAG">Leathercraft & Shoes</option>
                <option value="BEDDING">Bedding & Textiles</option>
                <option value="BILLING_PAYMENT">Payment & Invoicing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Quotation for 100 Convocation Lab Coats"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Message *</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Please include full details of your requirement..."
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              isLoading={loading}
              leftIcon={<Send className="w-4 h-4" />}
            >
              Send Message to EDC
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

