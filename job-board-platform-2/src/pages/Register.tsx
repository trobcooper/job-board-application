import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Briefcase, Mail, KeyRound, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'job_seeker' | 'recruiter'>('job_seeker');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all Fields.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password, role);
      setTimeout(() => {
        navigate('/dashboard');
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Credentials may already exist.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-neutral-50 min-h-[85vh] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 leading-relaxed" id="auth-register-page">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
            Create an Account
          </h2>
          <p className="mt-2 text-sm text-neutral-500 font-semibold">
            Join thousands of professional developers and modern engineering teams.
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white py-8 px-6 shadow-sm border border-neutral-100 rounded-2xl sm:px-10"
        >
          {error && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-4 bg-rose-50 border border-rose-100 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-rose-700 font-semibold"
              id="auth-error-banner"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit} id="auth-register-form">
            {/* Role Dual Cards Selector */}
            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2.5">
                Select Your Platform Role
              </label>
              <div className="grid grid-cols-2 gap-3" id="role-selection-grid">
                <button
                  type="button"
                  onClick={() => setRole('job_seeker')}
                  className={`p-3.5 rounded-xl border text-left transition flex flex-col items-start gap-1.5 ${
                    role === 'job_seeker'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-100'
                      : 'border-neutral-200 hover:bg-neutral-50 text-neutral-500'
                  }`}
                >
                  <User className={`w-5 h-5 ${role === 'job_seeker' ? 'text-indigo-600' : 'text-neutral-450'}`} />
                  <div>
                    <div className="text-xs font-bold font-sans">Job Seeker</div>
                    <div className="text-[10px] opacity-80 leading-tight">Explore openings & track applications</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('recruiter')}
                  className={`p-3.5 rounded-xl border text-left transition flex flex-col items-start gap-1.5 ${
                    role === 'recruiter'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-100'
                      : 'border-neutral-200 hover:bg-neutral-50 text-neutral-500'
                  }`}
                >
                  <Briefcase className={`w-5 h-5 ${role === 'recruiter' ? 'text-indigo-600' : 'text-neutral-450'}`} />
                  <div>
                    <div className="text-xs font-bold font-sans">Recruiter</div>
                    <div className="text-[10px] opacity-80 leading-tight">Post positions & source candidates</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3 w-4.5 h-4.5 text-neutral-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Connor"
                  className="w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4.5 h-4.5 text-neutral-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                Authentication Password
              </label>
              <div className="relative flex items-center">
                <KeyRound className="absolute left-3 w-4.5 h-4.5 text-neutral-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••• (Min 6 chars)"
                  className="w-full pl-10 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 rounded-xl text-sm font-medium transition"
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold text-sm rounded-xl shadow-sm hover:shadow transition pt-3.5"
              id="btn-submit-register"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Configuring Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-neutral-100 pt-5 text-center text-xs">
            <span className="text-neutral-550 font-medium">Already registered on TalentSync? </span>
            <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline">
              Sign In
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
