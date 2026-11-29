import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="py-12 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-fudma-green-800">
          Institutional Governance
        </span>
        <h1 className="text-3xl font-black font-heading text-slate-900 mt-1">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Entrepreneurship Development Centre (EDC), Federal University Dutsin-Ma
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed shadow-sm">
        <section className="space-y-2">
          <h2 className="font-heading font-bold text-base text-slate-900">1. Data Collection & Purpose</h2>
          <p>
            The Entrepreneurship Development Centre (EDC) of the Federal University Dutsin-Ma (FUDMA) collects
            student registration details, order requirements, sizing measurements, and transaction logs solely
            for the purpose of fulfilling commercial orders, scheduling service appointments, and managing university
            commercial operations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading font-bold text-base text-slate-900">2. Security of Customer Information</h2>
          <p>
            All account authentication uses secure HTTP-only cookies and cryptographically salted password hashes.
            Payment transactions processed via Paystack conform to PCI-DSS standards. We do not store credit or
            debit card details on EDC servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-heading font-bold text-base text-slate-900">3. Physical Data & Measurements</h2>
          <p>
            Tailoring sizing records, passport photograph files, and printing proofs remain protected within the
            Centre's digital archive and are accessible exclusively to authorized production supervisors.
          </p>
        </section>
      </div>
    </div>
  );
};

