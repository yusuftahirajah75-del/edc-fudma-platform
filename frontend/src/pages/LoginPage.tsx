import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { Lock, Mail, ArrowRight, ShieldCheck, UserCheck, Briefcase, Zap } from 'lucide-react';
import { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (userEmail: string, userPass: string) => {
    setEmail(userEmail);
    setPassword(userPass);
    setLoading(true);
    setError(null);
    try {
      const loggedUser = await login({ email: userEmail, password: userPass });
      if (redirect) {
        navigate(redirect);
      } else if (loggedUser?.role && loggedUser.role !== UserRole.CUSTOMER) {
        navigate('/admin');
      } else {
        navigate('/customer');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || err.message || 'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
        {/* Brand Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fudma-green-700 via-fudma-green-800 to-fudma-green-950 text-fudma-gold flex items-center justify-center font-heading font-black text-2xl mx-auto shadow-md ring-1 ring-fudma-gold/30">
            EDC
          </div>
          <span className="text-[11px] font-bold text-fudma-gold-dark uppercase tracking-wider block mt-4">
            Federal University Dutsin-Ma • v1.0
          </span>
          <h2 className="text-2xl font-black font-heading text-slate-900 mt-1">
            Sign In to EDC Portal
          </h2>
          <p className="text-xs font-medium text-slate-600 mt-1">
            "OUR SKILLS, <span className="text-fudma-green-800 font-bold">YOUR SOLUTIONS.</span>"
          </p>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        {/* 1-Click Instant Sign-In Cards */}
        <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-extrabold text-fudma-green-900 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              1-Click Instant Sign-In (v1.0 Accounts)
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => performLogin('admin@fudma.edu.ng', 'AdminPassword123!')}
              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:border-fudma-green-600 hover:shadow-sm transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-fudma-green-900 text-fudma-gold flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-fudma-green-800">
                    Super Administrator
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">admin@fudma.edu.ng</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-fudma-green-800 bg-emerald-50 px-2 py-1 rounded-lg">
                Sign In →
              </span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => performLogin('manager@fudma.edu.ng', 'ManagerPassword123!')}
              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:border-fudma-green-600 hover:shadow-sm transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-fudma-green-800">
                    Unit Operations Manager
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">manager@fudma.edu.ng</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-fudma-green-800 bg-emerald-50 px-2 py-1 rounded-lg">
                Sign In →
              </span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => performLogin('student@fudma.edu.ng', 'StudentPassword123!')}
              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:border-fudma-green-600 hover:shadow-sm transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-fudma-green-800 flex items-center justify-center flex-shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-fudma-green-800">
                    Student Customer
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">student@fudma.edu.ng</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-fudma-green-800 bg-emerald-50 px-2 py-1 rounded-lg">
                Sign In →
              </span>
            </button>
          </div>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="flex-shrink mx-3 text-[11px] text-slate-400 font-semibold uppercase">
            Or Enter Credentials
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@fudma.edu.ng"
                className="w-full text-xs rounded-xl border border-slate-300 pl-10 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs rounded-xl border border-slate-300 pl-10 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            variant="primary"
            className="w-full rounded-xl mt-2"
            isLoading={loading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Sign In
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-600">
          New to EDC FUDMA?{' '}
          <Link to="/register" className="font-bold text-fudma-green-800 hover:underline">
            Create Customer Account
          </Link>
        </div>
      </div>
    </div>
  );
};
