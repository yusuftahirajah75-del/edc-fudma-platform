import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { CustomerType } from '../types';
import { Button } from '../components/Button';
import { Alert } from '../components/Alert';
import { User, Mail, Lock, Phone, MapPin, ArrowRight } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>(CustomerType.STUDENT);
  const [matricOrRegNumber, setMatricOrRegNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [faculty, setFaculty] = useState('');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await register({
        fullName,
        email,
        password,
        phoneNumber,
        customerType,
        matricOrRegNumber: matricOrRegNumber || undefined,
        department: department || undefined,
        faculty: faculty || undefined,
        address: address || undefined,
      });

      navigate('/customer');
    } catch (err: any) {
      setError(
        err.response?.data?.message || err.message || 'Registration failed. Please check your details.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto">
      <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fudma-green-800 to-fudma-green-950 text-fudma-gold flex items-center justify-center font-heading font-black text-xl mx-auto shadow">
            EDC
          </div>
          <h1 className="text-2xl font-black font-heading text-slate-900 mt-3">
            Create Customer Account
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Federal University Dutsin-Ma Entrepreneurship Development Centre
          </p>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                placeholder="e.g. Fatima Bello"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+234 803 000 0000"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="student@fudma.edu.ng"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:ring-2 focus:ring-fudma-green-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Customer Classification *</label>
            <select
              value={customerType}
              onChange={e => setCustomerType(e.target.value as CustomerType)}
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 bg-white"
            >
              <option value={CustomerType.STUDENT}>FUDMA Student</option>
              <option value={CustomerType.STAFF}>FUDMA Academic / Non-Academic Staff</option>
              <option value={CustomerType.ALUMNI}>FUDMA Alumni</option>
              <option value={CustomerType.EXTERNAL_ORGANIZATION}>External Corporate / Organization</option>
              <option value={CustomerType.GENERAL_PUBLIC}>General Public Client</option>
            </select>
          </div>

          {/* Conditional Student / Staff fields */}
          {(customerType === CustomerType.STUDENT || customerType === CustomerType.STAFF) && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                University Academic Affiliation
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">
                    {customerType === CustomerType.STUDENT ? 'Matric Number' : 'Staff Number'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. FUDMA/2026/SCI/042"
                    value={matricOrRegNumber}
                    onChange={e => setMatricOrRegNumber(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 px-2 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Department</label>
                  <input
                    type="text"
                    placeholder="e.g. Biochemistry"
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 px-2 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Faculty</label>
                  <input
                    type="text"
                    placeholder="e.g. Faculty of Science"
                    value={faculty}
                    onChange={e => setFaculty(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 px-2 py-1.5"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Hostel / Office / Residential Address
            </label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="e.g. Hostel C Room 22, Take Off Campus, Dutsin-Ma"
              className="w-full text-xs rounded-xl border border-slate-300 px-3 py-2.5 focus:ring-2 focus:ring-fudma-green-500"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            variant="primary"
            className="w-full mt-4"
            isLoading={loading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Create My EDC Account
          </Button>
        </form>

        <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-600">
          Already registered with EDC?{' '}
          <Link to="/login" className="font-bold text-fudma-green-800 hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};

