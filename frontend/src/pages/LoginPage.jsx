import React, { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';

import { Wallet, Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, ArrowRight, CalendarDays, Activity, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';

const previewPoints = [
  { day: 'Today', value: '18.5k', height: 'h-[74%]' },
  { day: 'Day 5', value: '14k', height: 'h-[56%]' },
  { day: 'Day 10', value: '9k', height: 'h-[36%]' },
  { day: 'Day 15', value: '6.4k', height: 'h-[26%]' },
  { day: 'Day 20', value: '22k', height: 'h-[88%]' },
  { day: 'Day 25', value: '19k', height: 'h-[76%]' },
  { day: 'Day 30', value: '16k', height: 'h-[64%]' },
];

function ProductPreview() {
  return (
    <aside className="hidden lg:flex relative overflow-hidden flex-col justify-center rounded-[28px] bg-emerald-50 dark:bg-slate-900 border border-emerald-100 dark:border-slate-800 px-10 xl:px-16 py-8 min-w-0">
      <div aria-hidden="true" className="absolute right-0 top-0 w-72 h-72 rounded-full border-[36px] border-emerald-100/70 dark:border-emerald-900/30 -translate-y-1/3 translate-x-1/3" />
      <div className="relative max-w-[540px] mx-auto w-full">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-sm font-semibold mb-6">
          <Activity className="w-5 h-5" /> AI Financial Health & Cash-Flow Copilot
        </div>
        <h1 className="text-[clamp(2.4rem,4.1vw,4rem)] leading-[1.04] tracking-[-0.045em] font-semibold text-slate-900 dark:text-white max-w-[500px]">
          See what's next for your money.
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-300">Know how much you can spend, anticipate upcoming bills, and test decisions before they affect your balance.</p>

        <div className="relative mt-6 rounded-[22px] bg-white dark:bg-slate-950 border border-emerald-200/60 dark:border-slate-700 shadow-[0_18px_60px_-30px_rgba(35,93,145,0.35)] px-5 py-5 xl:px-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Cash-flow forecast</h2>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Illustrative data</span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div><p className="text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">₹16,000</p><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Projected balance in 30 days</p></div>
            <span className="rounded-full px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" /> 30 days</span>
          </div>
          <div className="relative mt-5 border-b border-slate-200 dark:border-slate-700">
            <div className="h-28 xl:h-32 flex items-end gap-2 sm:gap-3" aria-label="Example projected cash balances" role="img">
              {previewPoints.map((point, index) => <div key={point.day} className="flex-1 h-full flex items-end" title={`${point.day}: ₹${point.value}`}><div className={`w-full rounded-t-md ${point.height} ${index === 4 ? 'bg-emerald-600' : 'bg-emerald-200 dark:bg-emerald-800'}`} /></div>)}
            </div>
          </div>
          <div className="grid grid-cols-3 text-[10px] text-slate-500 dark:text-slate-400 mt-2"><span>Today</span><span className="text-center">Day 15</span><span className="text-right">Day 30</span></div>
          <div className="flex items-start gap-3 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <span className="w-9 h-9 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="w-5 h-5" /></span>
            <div><p className="text-sm font-semibold text-slate-800 dark:text-white">Cash buffer stays protected</p><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Example lowest balance: ₹6,400 · Buffer: ₹5,000</p></div>
          </div>
        </div>
      </div>
    </aside>
  );
}

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, googleLogin, isAuthenticated } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const from = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }


  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setErrorMessage(result.error || 'Failed to sign in. Please check your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (idToken) => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const result = await googleLogin(idToken);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setErrorMessage(result.error || 'Google authentication failed.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Google authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:p-5 gap-8">
      <ProductPreview />
      <main className="flex flex-col items-center justify-center px-6 sm:px-10 py-12 lg:py-8 min-w-0">
        <div className="max-w-[410px] w-full">
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-10 h-10 bg-emerald-700 rounded-xl text-white flex items-center justify-center"><Wallet className="w-5 h-5" /></div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white font-['Outfit']">FinTrack</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight font-['Outfit']">Welcome back to FinTrack</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 mb-7">Sign in to view your financial health and cash-flow forecast.</p>
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 text-xs animate-shake space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {errorMessage.toLowerCase().includes('verif') && (
                <div className="pt-2 border-t border-red-500/20 flex justify-end">
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(email)}`}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors text-xs"
                  >
                    <span>Verify Your Email Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Email / Password Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  id="login-email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 focus:outline-none"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-sm font-semibold shadow-sm  transition-all disabled:opacity-60 disabled:cursor-not-allowed min-h-[44px]"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 relative flex items-center justify-center">
            <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
            <span className="bg-white dark:bg-slate-950 px-3 text-xs font-medium text-slate-500 absolute">
              Or continue with
            </span>
          </div>

          {/* Google Sign-In */}
          <div className="mt-6">
            <GoogleLoginButton
              text="signin_with"
              disabled={isLoading}
              onSuccess={handleGoogleSuccess}
              onError={(err) => setErrorMessage(err.message)}
            />
          </div>

          {/* Register Callout */}
          <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
            >
              Create free account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
