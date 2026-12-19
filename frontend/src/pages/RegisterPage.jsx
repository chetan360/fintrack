import React, { useState, useEffect } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import GoogleLoginButton from '../components/auth/GoogleLoginButton';
import AuthCockpitPreview from '../components/auth/AuthCockpitPreview';
import BrandLogo from '../components/common/BrandLogo';

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com', 'tempmail.com', 'temp-mail.org', '10minutemail.com',
  '10minutemail.net', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org',
  'throwawaymail.com', 'fakeinbox.com', 'sharklasers.com', 'yopmail.com',
  'yopmail.fr', 'yopmail.net', 'dispostable.com', 'trashmail.com',
  'trashmail.net', 'trashmail.org', 'getairmail.com', 'mohmal.com',
  'fakemailgenerator.com', 'crazymailing.com', 'generator.email',
  'emailondeck.com', 'maildrop.cc', 'dropmail.me', 'nada.ltd',
  'inboxkitten.com', 'getnada.com', 'mytemp.email', 'tempinbox.com',
  'disposablemail.com', 'burnermail.io', 'tempail.com', 'trash-mail.com',
  'mohmal.in', 'tmail.ws', 'tempmailaddress.com', 'throwawayemailaddress.com',
]);

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { sendRegistrationOtp, register, googleLogin, isAuthenticated } = useAuthStore();

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailTrimmed = email.trim().toLowerCase();
    if (emailTrimmed.includes('@')) {
      const domain = emailTrimmed.split('@')[1];
      if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
        setErrorMessage('Temporary or disposable email addresses are not allowed. Please use a valid personal or work email.');
        return;
      }
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await sendRegistrationOtp(emailTrimmed, fullName.trim());
      if (result.success) {
        setStep(2);
        setCountdown(60);
        setResendSuccess(false);
        setOtpCode('');
      } else {
        setErrorMessage(result.error || 'Failed to send verification code. Please check your email address.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanCode = otpCode.trim();
    if (cleanCode.length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    try {
      const emailTrimmed = email.trim().toLowerCase();
      const result = await register(emailTrimmed, password, fullName.trim(), cleanCode);
      if (result.success) {
        navigate('/', { replace: true });
      } else {
        setErrorMessage(result.error || 'Invalid or expired verification code. Please try again.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed. Please check your verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || isLoading) return;
    setErrorMessage(null);
    setResendSuccess(false);
    setIsLoading(true);

    try {
      const emailTrimmed = email.trim().toLowerCase();
      const result = await sendRegistrationOtp(emailTrimmed, fullName.trim());
      if (result.success) {
        setResendSuccess(true);
        setCountdown(60);
      } else {
        setErrorMessage(result.error || 'Failed to resend verification code.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to resend verification code.');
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
        navigate('/', { replace: true });
      } else {
        setErrorMessage(result.error || 'Google registration failed.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Google registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const passwordMeetsLength = password.length >= 8;

  return (
    <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#0E1116] grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:p-5 gap-8 cockpit-paper-grain">
      <AuthCockpitPreview />

      <main className="flex flex-col items-center justify-center px-6 sm:px-10 py-10 lg:py-8 min-w-0">
        <div className="max-w-[440px] w-full bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] rounded-3xl p-7 sm:p-9">
          <div className="mb-7">
            <BrandLogo size="lg" subtitle="Financial Copilot" />
          </div>

          <h2 className="text-3xl font-semibold text-[#14191F] dark:text-[#F3F0EA] font-editorial">
            {step === 1 ? 'Join FinTrack' : 'Verify Your Email'}
          </h2>
          <p className="mt-2 text-sm text-[#524C42] dark:text-[#A0998C] mb-6">
            {step === 1
              ? 'Create your private cash-flow cockpit in under a minute.'
              : 'Enter the 6-digit verification code sent to your inbox.'}
          </p>

          {errorMessage && (
            <div className="mb-5 flex items-start gap-3 p-3.5 rounded-2xl bg-[#D9383A]/10 border border-[#D9383A]/30 text-[#D9383A] dark:text-[#FB7185] text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 1 && (
            <>
              <form className="space-y-4" onSubmit={handleStep1Submit}>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8C8476] absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-sm text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8C8476] absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-sm text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8C8476] absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-sm text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all"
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
                  {password && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                      {passwordMeetsLength ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399]" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-[#D96B27]" />
                      )}
                      <span className={passwordMeetsLength ? 'text-[#15803D] dark:text-[#34D399]' : 'text-[#D96B27]'}>
                        {passwordMeetsLength ? 'Password meets minimum length' : 'Minimum 8 characters required'}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#524C42] dark:text-[#A0998C] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8C8476] absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat your password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-sm text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D96B27] hover:bg-[#C25818] dark:bg-[#FA7F35] dark:hover:bg-[#D96B27] active:scale-[0.99] text-[#FFFDF9] dark:text-[#0E1116] text-sm font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed min-h-[44px]"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{isLoading ? 'Sending Verification Code...' : 'Continue & Verify Email'}</span>
                </button>
              </form>

              <div className="mt-6 relative flex items-center justify-center">
                <div className="border-t border-[#DDD6C7] dark:border-[#242B36] w-full" />
                <span className="bg-[#FFFDF9] dark:bg-[#151A22] px-3 text-[11px] font-semibold text-[#8C8476] uppercase tracking-wider absolute">
                  Or continue with
                </span>
              </div>

              <div className="mt-6">
                <GoogleLoginButton
                  text="signup_with"
                  disabled={isLoading}
                  onSuccess={handleGoogleSuccess}
                  onError={(err) => setErrorMessage(err.message)}
                />
              </div>

              <div className="mt-6 text-center text-xs text-[#524C42] dark:text-[#A0998C]">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#D96B27] dark:text-[#FA7F35] hover:underline"
                >
                  Sign in
                </Link>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="p-3.5 rounded-2xl bg-[#15803D]/10 border border-[#15803D]/25 text-[#15803D] dark:text-[#34D399] text-xs flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Verification Code Sent</p>
                  <p className="mt-1 text-[#524C42] dark:text-[#A0998C] leading-relaxed">
                    We sent a 6-digit code to{' '}
                    <span className="font-mono font-semibold text-[#14191F] dark:text-[#F3F0EA]">{email}</span>. Enter it below to complete registration.
                  </p>
                </div>
              </div>

              {resendSuccess && (
                <div className="p-3 rounded-xl bg-[#15803D]/10 border border-[#15803D]/25 text-[#15803D] dark:text-[#34D399] text-xs text-center">
                  A fresh 6-digit verification code has been dispatched to your email.
                </div>
              )}

              <form onSubmit={handleStep2Submit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#524C42] dark:text-[#A0998C] mb-1.5 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-[#D96B27]" />
                    <span>Enter 6-Digit Code</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    autoFocus
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full text-center tracking-[12px] text-2xl font-mono py-3 rounded-xl bg-[#F6F3EC] dark:bg-[#0E1116] border border-[#DDD6C7] dark:border-[#242B36] text-[#14191F] dark:text-[#F3F0EA] placeholder:text-[#8C8476] placeholder:tracking-normal placeholder:text-base focus:outline-none focus:ring-2 focus:ring-[#D96B27]/30 focus:border-[#D96B27] transition-all font-bold"
                  />
                  <p className="mt-1.5 text-[11px] text-[#8C8476] text-center">
                    Check your inbox or spam folder
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || otpCode.length !== 6}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D96B27] hover:bg-[#C25818] dark:bg-[#FA7F35] dark:hover:bg-[#D96B27] text-[#FFFDF9] dark:text-[#0E1116] text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{isLoading ? 'Creating Account...' : 'Verify & Create Account'}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-[#DDD6C7] dark:border-[#242B36] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#524C42] dark:text-[#A0998C]">Didn&apos;t receive the code?</span>
                  <button
                    type="button"
                    disabled={countdown > 0 || isLoading}
                    onClick={handleResendOtp}
                    className="inline-flex items-center gap-1 font-semibold text-[#D96B27] dark:text-[#FA7F35] hover:underline disabled:text-[#8C8476] disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>{countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}</span>
                  </button>
                </div>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setErrorMessage(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#524C42] dark:text-[#A0998C] hover:text-[#14191F] dark:hover:text-[#F3F0EA]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Change email address or details</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
