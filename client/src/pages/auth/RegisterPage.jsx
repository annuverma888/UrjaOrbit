import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Wrench,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import urjaorbitLogo from '../../assets/urjaorbit-logo.png';

const RegisterPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');

  // Determine initial role from URL or default to 'technician'
  const initialRole = roleParam === 'epc_company' ? 'epc_company' : 'technician';
  const [selectedRole, setSelectedRole] = useState(initialRole);

  // Sync state if query parameter changes
  useEffect(() => {
    if (roleParam === 'epc_company' || roleParam === 'technician') {
      setSelectedRole(roleParam);
    }
  }, [roleParam]);

  const { user, loading: authLoading, isAuthenticated, register, loginWithGoogle, getDashboardPath, authError, setAuthError } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Clear previous errors when landing on register page
  useEffect(() => {
    if (setAuthError) {
      setAuthError(null);
    }
  }, [setAuthError]);

  // Auto-redirect if user is already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      const dest = user.role === 'pending_role' ? `/choose-role?role=${selectedRole}` : getDashboardPath(user.role);
      console.log('[AUTH] Redirecting to dashboard:', dest);
      navigate(dest, { replace: true });
    }
  }, [authLoading, isAuthenticated, user, selectedRole, getDashboardPath, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Compute simple password strength (0 to 4)
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 1) return { score: 1, label: t('auth.passwordWeak', 'Weak'), color: 'bg-rose-500' };
    if (score === 2) return { score: 2, label: t('auth.passwordFair', 'Fair'), color: 'bg-amber-500' };
    if (score === 3) return { score: 3, label: t('auth.passwordGood', 'Good'), color: 'bg-teal-500' };
    return { score: 4, label: t('auth.passwordStrong', 'Strong'), color: 'bg-emerald-600' };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage(t('errors.passwordsDoNotMatch', 'Passwords do not match. Please re-enter your password.'));
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage(t('errors.passwordTooShort', 'Password must be at least 6 characters long.'));
      return;
    }

    try {
      setLoading(true);
      const { user: registeredUser } = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: selectedRole,
      });

      setSuccessMessage(t('auth.signUpSuccess', 'Account created successfully! Redirecting...'));
      setTimeout(() => {
        if (registeredUser.role === 'pending_role') {
          navigate(`/choose-role?role=${selectedRole}`, { replace: true });
        } else {
          navigate(getDashboardPath(registeredUser.role), { replace: true });
        }
      }, 500);
    } catch (err) {
      setErrorMessage(err.message || t('errors.somethingWentWrong', 'Registration failed.'));
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setGoogleLoading(true);

    try {
      const res = await loginWithGoogle();
      if (res && res.user) {
        setSuccessMessage(t('auth.signUpSuccess', 'Account connected successfully! Redirecting...'));
        const dest = res.destination || (res.user.role === 'pending_role' ? `/choose-role?role=${selectedRole}` : getDashboardPath(res.user.role));
        console.log('[AUTH] Redirecting to dashboard:', dest);
        navigate(dest, { replace: true });
      }
    } catch (err) {
      console.error('Google Sign-up initiation error:', err);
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

      {/* Centered Registration Card */}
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
            {t('auth.createAccount', 'Create Your Account')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            {t('auth.registerSubtitle', 'Create your UrjaOrbit account to get started.')}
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

            {/* Role Selection Cards */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                {t('auth.chooseRole', 'Choose Account Type')}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Technician Card */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('technician')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus-ring flex flex-col justify-between ${
                    selectedRole === 'technician'
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        selectedRole === 'technician' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <Wrench size={14} />
                      </div>
                      <span className="text-xs font-bold text-slate-900">{t('auth.technicianRoleTitle', 'I am a Technician')}</span>
                    </div>
                    {selectedRole === 'technician' && (
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {t('auth.technicianRoleDesc', 'Build my profile, find projects and get hired.')}
                  </p>
                </button>

                {/* EPC Company Card */}
                <button
                  type="button"
                  onClick={() => setSelectedRole('epc_company')}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer focus-ring flex flex-col justify-between ${
                    selectedRole === 'epc_company'
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        selectedRole === 'epc_company' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <Building2 size={14} />
                      </div>
                      <span className="text-xs font-bold text-slate-900">{t('auth.epcRoleTitle', 'I am an EPC Company')}</span>
                    </div>
                    {selectedRole === 'epc_company' && (
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {t('auth.epcRoleDesc', 'Find technicians, post projects and hire workforce.')}
                  </p>
                </button>
              </div>
            </div>

            {/* Continue with Google */}
            <div>
              <GoogleSignInButton
                onClick={handleGoogleSignUp}
                loading={googleLoading}
                disabled={loading}
                text={t('auth.continueWithGoogle', 'Continue with Google')}
              />
            </div>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 absolute">
                {t('auth.orContinueWithEmail', 'Or register with email')}
              </span>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="register-name" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('auth.fullName', 'Full Name')} *
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    id="register-name"
                    type="text"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Rahul Kumar"
                    autoComplete="name"
                    className="w-full text-xs sm:text-sm pl-10 pr-3 py-2.5 min-h-[44px] border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-email" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('auth.email', 'Email Address')} *
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    id="register-email"
                    type="email"
                    required
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="user@urjaorbit.in"
                    autoComplete="email"
                    className="w-full text-xs sm:text-sm pl-10 pr-3 py-2.5 min-h-[44px] border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="register-password" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('auth.password', 'Password')} *
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full text-xs sm:text-sm pl-10 pr-10 py-2.5 min-h-[44px] border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Password strength indicator */}
                {formData.password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden flex gap-1">
                      <div className={`h-full flex-1 rounded-full ${formData.password.length >= 6 ? passwordStrength.color : 'bg-slate-200'}`} />
                      <div className={`h-full flex-1 rounded-full ${passwordStrength.score >= 2 ? passwordStrength.color : 'bg-slate-200'}`} />
                      <div className={`h-full flex-1 rounded-full ${passwordStrength.score >= 3 ? passwordStrength.color : 'bg-slate-200'}`} />
                      <div className={`h-full flex-1 rounded-full ${passwordStrength.score >= 4 ? passwordStrength.color : 'bg-slate-200'}`} />
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {passwordStrength.label}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('auth.confirmPassword', 'Confirm Password')} *
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full text-xs sm:text-sm pl-10 pr-10 py-2.5 min-h-[44px] border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 w-9 h-9 min-w-[36px] min-h-[36px] flex items-center justify-center rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full py-2.5 px-4 min-h-[46px] btn-primary-gradient text-white rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer focus-ring mt-2"
              >
                <span>{loading ? t('auth.signingUp', 'Creating Account...') : t('auth.register', 'Create Account')}</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="text-center pt-2 text-xs text-slate-500">
              {t('auth.haveAccount', 'Already have an account?')}{' '}
              <Link to="/login" className="font-bold text-emerald-600 hover:underline">
                {t('auth.login', 'Login')}
              </Link>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
