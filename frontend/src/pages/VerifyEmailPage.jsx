import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Wallet, CheckCircle2, AlertCircle, Loader2, ArrowRight, Mail, RefreshCw, KeyRound, Sparkles } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyEmail, resendVerification, isAuthenticated, user } = useAuthStore();

  const tokenParam = searchParams.get('token') || '';
  const emailParam = searchParams.get('email') || (user?.email ?? '');
  const isNewlyRegistered = searchParams.get('registered') === '1';

  const [otpCode, setOtpCode] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const [resendEmail, setResendEmail] = useState(emailParam);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Auto-verify if token is provided in URL query parameter
  useEffect(() => {
    if (!tokenParam) return;

    let isMounted = true;
    const performLinkVerification = async () => {
      setStatus('loading');
      try {
        await verifyEmail(tokenParam);
        if (isMounted) {
          setStatus('success');
          setMessage('Your email address has been successfully verified! You now have full access to FinTrack.');
        }
      } catch (err) {
        if (isMounted) {
          setStatus('error');
          setMessage(err.message || 'Verification link is invalid or has expired. Please enter the 6-digit code or request a new link.');
        }
      }
    };

    performLinkVerification();
    return () => {
      isMounted = false;
    };
  }, [tokenParam, verifyEmail]);

  // Resend countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Handle 6-Digit OTP Code Submission
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = otpCode.trim();
    if (cleanCode.length !== 6) {
      setStatus('error');
      setMessage('Please enter a complete 6-digit verification code.');
      return;
    }

    setStatus('loading');
    setMessage('');
    try {
      await verifyEmail(cleanCode);
      setStatus('success');
      setMessage('Your email address has been successfully verified! You now have full access to FinTrack.');
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Invalid or expired verification code. Please check your code or request a new one.');
    }
  };

  // Handle Resend Request
  const handleResend = async (e) => {
    e.preventDefault();
    const target = resendEmail.trim();
    if (!target) return;

    setIsResending(true);
    setResendSuccess(false);
    setMessage('');
    try {
      await resendVerification(target);
      setResendSuccess(true);
      setCountdown(60); // 60-second cooldown
    } catch (err) {
      setMessage(err.message || 'Failed to resend verification email.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Ambient background glow */}

      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-700 shadow-sm  text-white mb-3">
          <Wallet className="w-7 h-7" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-['Outfit']">
          Email Verification
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Verify your email address to secure your FinTrack account
        </p>
      </div>

      {/* Status Card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4 sm:px-0">
        <div className="bg-white dark:bg-slate-900  py-8 px-6 sm:px-10 shadow-sm rounded-2xl border border-slate-200 dark:border-slate-800 text-center">

          {/* Newly Registered Prompt Banner */}
          {isNewlyRegistered && status !== 'success' && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs text-left flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-800 dark:text-emerald-200">Account Created!</p>
                <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                  We've sent a 6-digit verification code to <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">{emailParam || 'your inbox'}</span>. Please enter the code below to activate your account.
                </p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {status === 'loading' && (
            <div className="py-8 space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Verifying Email...</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">Please wait while we validate your credentials.</p>
            </div>
          )}

          {/* Success State */}
          {status === 'success' && (
            <div className="py-4 space-y-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 shadow-sm  animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Email Verified!</h3>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{message}</p>
              </div>

              <div className="pt-2">
                {isAuthenticated ? (
                  <Link
                    to="/"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-sm font-semibold shadow-sm  transition-all"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-sm font-semibold shadow-sm  transition-all"
                  >
                    <span>Sign In to Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* OTP Input Form & Interactive Verification (When idle or error) */}
          {(status === 'idle' || status === 'error') && (
            <div className="space-y-6">
              {status === 'error' && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 text-xs text-left animate-shake">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{message}</span>
                </div>
              )}

              {/* 6-Digit Code Form */}
              <form onSubmit={handleOtpSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Enter 6-Digit Verification Code</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full text-center tracking-[12px] text-2xl font-mono py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-600 placeholder:tracking-normal placeholder:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-bold"
                  />
                  <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400 text-center">
                    Check your email inbox or spam folder for the code
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={otpCode.length !== 6 || status === 'loading'}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-sm font-semibold shadow-sm  transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify Account</span>
                </button>
              </form>

              {/* Resend Section */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 text-left space-y-3">
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>Didn't receive the code?</span>
                  </span>
                  {countdown > 0 && (
                    <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                      Resend in {countdown}s
                    </span>
                  )}
                </h4>

                {resendSuccess ? (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">
                    A fresh 6-digit verification code and link have been sent to your email!
                  </div>
                ) : (
                  <form onSubmit={handleResend} className="space-y-3">
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        type="email"
                        required
                        value={resendEmail}
                        onChange={(e) => setResendEmail(e.target.value)}
                        placeholder="your-email@example.com"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isResending || countdown > 0 || !resendEmail.trim()}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isResending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      <span>{isResending ? 'Sending...' : countdown > 0 ? `Wait ${countdown}s` : 'Resend Verification Email'}</span>
                    </button>
                  </form>
                )}
              </div>

              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Return to Sign In
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
