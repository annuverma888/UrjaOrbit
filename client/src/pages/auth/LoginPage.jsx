import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import urjaorbitLogo from '../../assets/urjaorbit-logo.png';

const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading, isAuthenticated, login, loginWithGoogle, getDashboardPath, authError, setAuthError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Clear previous errors when landing on login page
  useEffect(() => {
    if (setAuthError) {
      setAuthError(null);
    }
  }, [setAuthError]);

  // Handle redirect from protected route
  const from = location.state?.from?.pathname;

  // Auto-redirect if user is already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      const dest = user.role === 'pending_role' ? '/choose-role' : (from || getDashboardPath(user.role));
      console.log('[AUTH] Redirecting to dashboard:', dest);
      navigate(dest, { replace: true });
    }
  }, [authLoading, isAuthenticated, user, from, getDashboardPath, navigate]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      setLoading(true);
      const { user: authedUser } = await login(email, password);
      setSuccessMessage(t('auth.signInSuccess', 'Successfully signed in! Redirecting...'));
      setTimeout(() => {
        if (authedUser.role === 'pending_role') {
          navigate('/choose-role', { replace: true });
        } else if (from) {
          navigate(from, { replace: true });
        } else {
          navigate(getDashboardPath(authedUser.role), { replace: true });
        }
      }, 500);
    } catch (err) {
      setErrorMessage(err.message || t('errors.incorrectPassword', 'Invalid email or password.'));
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setGoogleLoading(true);

    try {
      const res = await loginWithGoogle();
      if (res && res.user) {
        setSuccessMessage(t('auth.signInSuccess', 'Successfully signed in! Redirecting...'));
        const dest = res.destination || (res.user.role === 'pending_role' ? '/choose-role' : (from || getDashboardPath(res.user.role)));
        console.log('[AUTH] Redirecting to dashboard:', dest);
        navigate(dest, { replace: true });
      }
    } catch (err) {
      console.error('Google Sign-in initiation error:', err);
      setErrorMessage(err.message || t('errors.somethingWentWrong', 'Google Sign-In could not be completed. Please try again.'));
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen auth-surface flex flex-col justify-center py-6 sm:py-12 px-4 sm:px-6 lg:px-8">
      {/* Top Navigation Bar: Back to Home */}
      <div className="max-w-md mx-auto w-full mb-4 flex items-center justify-start">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition-colors focus-ring rounded-lg py-1 px-2"
          aria-label={t('auth.backToHome', 'Back to Home')}
        >
          <ArrowLeft size={14} className="shrink-0" />
          <span>{t('auth.backToHome', 'Back to Home')}</span>
        </Link>
      </div>

      {/* Centered Login Card */}
      <div className="max-w-md mx-auto w-full bg-white rounded-2xl border border-slate-200/90 shadow-elevated overflow-hidden animate-fade-in-up">
        <div className="h-1 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-400" />
        <div className="p-6 sm:p-8 space-y-6">
        {/* Brand Logo */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center justify-center focus-ring rounded-xl py-1" aria-label="UrjaOrbit Home">
            <img
              src={urjaorbitLogo}
              alt="UrjaOrbit"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {t('auth.login', 'Sign In')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Sign in to continue to your UrjaOrbit account.
          </p>
        </div>

            {/* Error & Success Feedback */}
            {(errorMessage || authError) && (
              <div
                role="alert"
                className="p-3.5 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2.5"
              >
                <AlertCircle size={16} className="text-rose-600 shrink-0" />
                <span>{errorMessage || authError}</span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2.5"
              >
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Continue with Google */}
            <div>
              <GoogleSignInButton
                onClick={handleGoogleSignIn}
                loading={googleLoading}
                disabled={loading}
                text={t('auth.continueWithGoogle', 'Continue with Google')}
              />
            </div>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 absolute">
                {t('auth.orContinueWithEmail', 'Or sign in with email')}
              </span>
            </div>

            {/* Login Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('auth.email', 'Email Address')}
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full text-xs sm:text-sm pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="login-password" className="block text-xs font-bold text-slate-700">
                    {t('auth.password', 'Password')}
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                  >
                    {t('auth.forgotPasswordQuestion', 'Forgot Password?')}
                  </Link>
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full text-xs sm:text-sm pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full py-2.5 px-4 min-h-[46px] btn-primary-gradient text-white rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer focus-ring"
              >
                <span>{loading ? t('auth.signingIn', 'Signing in...') : t('auth.login', 'Login')}</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="text-center pt-2 text-xs text-slate-500">
              {t('auth.noAccount', "Don't have an account?")}{' '}
              <Link to="/register" className="font-bold text-emerald-600 hover:underline">
                {t('auth.register', 'Create one')}
              </Link>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
