import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckSquare, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function RegisterPage() {
  const showToast = useToast();
  const navigate = useNavigate();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validate = () => {
    const next: typeof fieldErrors = {};
    if (!fullName.trim()) {
      next.fullName = 'Full name is required.';
    }
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) {
      showToast('Please fix the errors in the form', 'error');
      return;
    }

    try {
      await register(fullName, email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
      showToast(err instanceof Error ? err.message : 'Unable to create account.', 'error');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.08),transparent_48%),radial-gradient(circle_at_80%_75%,rgba(255,255,255,0.05),transparent_52%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel-studio relative z-10 grid w-full max-w-5xl grid-cols-1 items-stretch overflow-hidden rounded-3xl lg:grid-cols-12"
      >
        {/* 3D Checklist Illustration Panel (above form on mobile, beside form on desktop) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex flex-col justify-between overflow-hidden border-b border-white/15 bg-[#070707] p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/30 bg-white/10 font-display text-sm font-bold text-white">
              F
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              FlowUp.
            </span>
          </div>

          <div className="my-6 flex flex-1 items-center justify-center">
            {!imageError ? (
              <div className="relative flex w-full max-w-[260px] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#050505] shadow-[0_24px_50px_rgba(0,0,0,0.85)] lg:max-w-[300px]">
                <img
                  src="/src/assets/images/register_checklist_3d_1797588937729.jpg"
                  alt="3D liquid chrome frosted glass checklist illustration"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[3/4] w-full max-w-[260px] flex-col items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-b from-white/10 to-black p-6 text-center">
                <CheckSquare className="h-12 w-12 text-[#D9D9D9]" />
                <p className="mt-4 font-display text-sm font-medium text-white">
                  Structured Task Flow
                </p>
              </div>
            )}
          </div>

          <div>
            <p className="font-display text-base font-semibold text-white">
              Precision task orchestration
            </p>
            <p className="mt-1 text-sm text-[#A5A5A5]">
              Organize priorities, move cards seamlessly across columns, and track progress in real time.
            </p>
          </div>
        </motion.div>

        {/* Registration Form */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">
          <div className="mb-7">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
              Create your FlowUp account
            </h1>
            <p className="mt-1.5 text-sm text-[#A5A5A5]">
              Set up your personal workspace in seconds.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                  }}
                  placeholder="Jordan Vance"
                  className="chrome-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-[#D9D9D9]">{fieldErrors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder="jordan@studio.io"
                  className="chrome-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#D9D9D9]">{fieldErrors.email}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-[#D9D9D9]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                    }}
                    placeholder="Min. 6 characters"
                    className="chrome-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#A5A5A5] transition-colors hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs text-[#D9D9D9]">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-confirm-password"
                  className="mb-1.5 block text-sm font-medium text-[#D9D9D9]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                      }
                    }}
                    placeholder="Repeat password"
                    className="chrome-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#A5A5A5] transition-colors hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-xs text-[#D9D9D9]">{fieldErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="chrome-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
            >
              <span>Create Account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#A5A5A5]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
