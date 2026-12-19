import React, { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';
import AuthCockpitPreview from '../components/auth/AuthCockpitPreview';
import BrandLogo from '../components/common/BrandLogo';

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
    <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#0E1116] grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:p-5 gap-8 cockpit-paper-grain">
      <AuthCockpitPreview />

      <main className="flex flex-col items-center justify-center px-6 sm:px-10 py-12 lg:py-8 min-w-0">
        <div className="max-w-[420px] w-full bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] rounded-3xl p-7 sm:p-9">
          <div className="mb-8">
            <BrandLogo size="lg" subtitle="Financial Copilot" />
          </div>

          <h2 className="text-3xl font-semibold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
            Welcome back to FinTrack
          </h2>
          <p className="mt-2 text-sm text-[#524C42] dark:text-[#A0998C] mb-7">
            Sign in to check your financial health score and 30-day cash-flow runway.
          </p>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-[#D9383A]/10 border border-[#D9383A]/30 text-[#D9383A] dark:text-[#FB7185] text-xs space-y-2">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {errorMessage.toLowerCase().includes('verif') && (
                <div className="pt-2 border-t border-[#D9383A]/20 flex justify-end">
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(email)}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#D96B27] hover:underline text-xs"
                  >
                    <span>Verify Your Email Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C] mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C8476] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  id="login-email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-sm text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#D96B27] dark:text-[#FA7F35] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C8476] absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-sm text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 p-1 text-[#8C8476] hover:text-[#14191F] dark:hover:text-[#F3F0EA] focus:outline-none"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D96B27] hover:bg-[#C25818] dark:bg-[#FA7F35] dark:hover:bg-[#D96B27] active:scale-[0.99] text-[#FFFDF9] dark:text-[#0E1116] text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed min-h-[44px]"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 relative flex items-center justify-center">
            <div className="border-t border-[#DDD6C7] dark:border-[#242B36] w-full" />
            <span className="bg-[#FFFDF9] dark:bg-[#151A22] px-3 text-[11px] font-semibold uppercase tracking-wider text-[#8C8476] absolute">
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

          <div className="mt-6 text-center text-sm text-[#524C42] dark:text-[#A0998C]">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#D96B27] dark:text-[#FA7F35] hover:underline"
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
