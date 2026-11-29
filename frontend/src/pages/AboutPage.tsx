import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Award, Users, BookOpen, Compass, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '../components/Button';

export const AboutPage: React.FC = () => {
  return (
    <div className="py-12 sm:py-16 space-y-16">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fudma-green-100 text-fudma-green-900 text-xs font-semibold mb-4">
            <span>Institutional Profile</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-heading text-slate-900 tracking-tight">
            About Entrepreneurship Development Centre (EDC)
          </h1>
          <p className="mt-2 text-base font-semibold text-fudma-gold-dark">
            Federal University Dutsin-Ma (FUDMA) Branch
          </p>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Official Motto: <span className="font-bold text-fudma-green-800">"OUR SKILLS, <span className="text-amber-600 font-extrabold">YOUR SOLUTIONS.</span>"</span>
          </p>
        </div>
      </div>

      {/* Main Narrative */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-2xl font-bold font-heading text-slate-900">
              Transforming Vocational Mastery into Commercial Excellence
            </h2>
            <p>
              The Entrepreneurship Development Centre (EDC) at the Federal University Dutsin-Ma is established
              to champion hands-on vocational proficiency, self-reliance, and commercial standard output.
              Operating under university management, the Centre bridges theoretical knowledge with tangible,
              market-competitive craft skills.
            </p>
            <p>
              Under our proud motto, <strong className="text-fudma-green-900">"OUR SKILLS, <span className="text-amber-600 font-extrabold">YOUR SOLUTIONS</span>,"</strong> the Centre serves university staff,
              students, external corporate organizations, and the broader Dutsin-Ma and Katsina communities with
              premium-quality products and bespoke services across seven dedicated business units: Tailoring, Bakery, Hair Making, Printing, One Minute Passport, Shoes & Bags, and Bedding.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="block text-2xl font-black font-heading text-fudma-green-800">7</span>
                <span className="text-xs text-slate-500 font-medium">Official Enterprise Units</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="block text-2xl font-black font-heading text-fudma-gold-dark">100%</span>
                <span className="text-xs text-slate-500 font-medium">Quality Guaranteed</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-fudma-green-900 to-fudma-green-950 p-8 text-white space-y-6 shadow-xl">
            <h3 className="text-xl font-bold font-heading text-fudma-gold">Our Vision & Mission</h3>
            <div className="space-y-4 text-xs sm:text-sm text-slate-200">
              <div>
                <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-1">Our Vision</h4>
                <p>
                  To be a premier university-based entrepreneurship enterprise in Nigeria, renowned for exceptional
                  product standards, practical human capacity building, and innovative client solutions.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-1">Our Mission</h4>
                <p>
                  To deliver reliable, high-grade goods and services across our Bakery, Hair Making, Shoes & Bags,
                  and Bedding units while nurturing the next generation of creative entrepreneurs.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-fudma-green-800 text-xs text-slate-300">
              📍 Centrally located at <strong>Sports Complex Take Off Campus, Federal University Dutsin-Ma, Dutsin-Ma</strong>.
            </div>
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="bg-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-fudma-green-800">
              Guiding Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading mt-1">
              The Pillars of EDC Quality
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <ShieldCheck className="w-8 h-8 text-fudma-green-700 mb-4" />
              <h3 className="font-heading font-bold text-base text-slate-900 mb-2">Institutional Integrity</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                As a federal university institution, all our pricing is official, fair, and transparent. We never
                compromise on materials or workmanship.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <Award className="w-8 h-8 text-fudma-gold mb-4" />
              <h3 className="font-heading font-bold text-base text-slate-900 mb-2">Master Craftsmanship</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our workshops are directed by skilled master artisans with extensive commercial industry experience,
                ensuring immaculate finishes and strict adherence to client specifications.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <BookOpen className="w-8 h-8 text-fudma-blue mb-4" />
              <h3 className="font-heading font-bold text-base text-slate-900 mb-2">Empowerment Through Skills</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every order placed with EDC directly advances student apprenticeship and practical entrepreneurship
                training at FUDMA.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl bg-fudma-green-800 text-white p-8 sm:p-12">
          <h2 className="text-2xl sm:text-3xl font-black font-heading">
            Partner With EDC FUDMA Today
          </h2>
          <p className="mt-3 text-sm text-slate-200 max-w-xl mx-auto">
            Experience reliable commercial production for your departmental uniforms, bulk printing,
            celebration cakes, or customized bedding.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <Link to="/products">
              <Button variant="secondary" size="lg">
                Explore Marketplace
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg" className="text-white border-white/50 hover:bg-white/10">
                Contact Our Team
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

