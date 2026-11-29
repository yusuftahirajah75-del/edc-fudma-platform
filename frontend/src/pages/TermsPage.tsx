import React from 'react';

export const TermsPage: React.FC = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
          Official Terms & Mandate
        </span>
        <h1 className="text-3xl font-black font-heading text-slate-900 mt-1">
          Terms & Conditions of Service
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm">
        <section className="space-y-2">
          <h2 className="font-heading font-bold text-base text-slate-900">1. Quotations & Custom Orders</h2>
          <p>
            Official quotations issued by EDC unit managers are valid for the duration indicated on the quotation
            document (default 14 days). Custom production (such as tailoring, celebration cakes, and flex banners)
            commences only upon receipt of verified payment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading font-bold text-base text-slate-900">2. Collection at Sports Complex Hub</h2>
          <p>
            Standard pickup is conducted at the Sports Complex Take Off Campus, Federal University Dutsin-Ma.
            Customers must provide their generated order number or physical receipt upon collection.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading font-bold text-base text-slate-900">3. Proof Approval Policy</h2>
          <p>
            For printing and customized regalia, customers must approve digital design proofs before mass printing.
            EDC is not liable for orthographic errors present in customer-approved proofs.
          </p>
        </section>
      </div>
    </div>
  );
};

