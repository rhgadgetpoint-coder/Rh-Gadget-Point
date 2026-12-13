import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Lock,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { AUTHORIZED_ADMIN_EMAIL } from '@/src/config/firebase';

export function AdminLoginView() {
  const {
    loginGoogleAdmin,
    loginFirebaseAdmin,
    setActiveView,
    settings,
  } = useStore();

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    try {
      setSubmitting(true);
      await loginGoogleAdmin();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Google sign-in failed. Try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your authorized admin email and password.');
      return;
    }
    try {
      setSubmitting(true);
      await loginFirebaseAdmin(email, password);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Verify Email/Password is enabled in Firebase Console.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <button
          type="button"
          onClick={() => setActiveView('storefront')}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#00B4FF] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {settings.storeName}</span>
        </button>

        <div className="rounded-2xl bg-[#060910] neon-card-border p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#00A3FF]/15 border border-[#00B4FF]/50 flex items-center justify-center text-[#00B4FF]">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Admin Login
              </h1>
              <p className="text-xs text-slate-400">{settings.storeName}</p>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 flex items-start gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Firebase Authentication & Cloud Firestore are connected. Sign in with{' '}
              <strong className="text-white">{AUTHORIZED_ADMIN_EMAIL}</strong> to manage products, banners, and WhatsApp settings.
            </span>
          </div>

          {error && (
            <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/35 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          {/* Primary Google Sign-In (Configured by ProvisionFirebase) */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00AEFF] hover:from-[#0055DD] hover:to-[#0099EE] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 electric-glow cursor-pointer transition-all"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {submitting ? 'Signing In...' : 'Sign in with Google (Admin)'}
            </span>
          </button>

          {/* Secondary Email/Password Toggle */}
          <div className="pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => setShowEmailForm((v) => !v)}
              className="w-full flex items-center justify-between text-xs text-slate-400 hover:text-white py-1 cursor-pointer"
            >
              <span>Sign in with Email & Password</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  showEmailForm ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showEmailForm && (
              <form onSubmit={handleEmailSubmit} className="mt-4 space-y-3.5">
                <p className="text-[11px] text-slate-400">
                  Requires Email/Password provider enabled in Firebase Console → Authentication.
                </p>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 rounded-lg bg-black border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00B4FF]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter Firebase password"
                      className="w-full h-10 pl-9 pr-3 rounded-lg bg-black border border-slate-700 text-sm text-white focus:outline-none focus:border-[#00B4FF]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-10 rounded-lg border border-[#00B4FF]/60 hover:bg-[#00A3FF]/15 text-xs font-semibold text-[#00D4FF] cursor-pointer"
                >
                  {submitting ? 'Authenticating...' : 'Sign In with Email & Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
