import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Menu,
  X,
  ArrowRight,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Briefcase,
  Compass,
  User,
  Building2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import LanguageSelector from './LanguageSelector';
import urjaorbitLogo from '../../assets/urjaorbit-logo.png';

const Navbar = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated, isTechnician, isCompany, isAdmin, logout, requestLogout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const getDashboardRoute = useCallback(() => {
    if (user?.role === 'pending_role') return '/choose-role';
    if (isAdmin) return '/admin/dashboard';
    if (isCompany) return '/epc/dashboard';
    return '/technician/dashboard';
  }, [user?.role, isAdmin, isCompany]);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    if (typeof requestLogout === 'function') {
      requestLogout('/');
    } else {
      logout();
      navigate('/');
    }
  };

  // Smooth scroll handler for section anchors and route navigation
  const handleNavClick = (e, target) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (target.type === 'route') {
      navigate(target.path);
      return;
    }

    if (target.type === 'home') {
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.pushState(null, '', '/');
        setActiveSection('');
      } else {
        navigate('/');
      }
      return;
    }

    if (target.type === 'section') {
      const sectionId = target.id;
      if (location.pathname !== '/') {
        navigate(`/#${sectionId}`);
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 150);
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          window.history.pushState(null, '', `#${sectionId}`);
          setActiveSection(sectionId);
        }
      }
    }
  };

  // Nav Items: Home, Who It's For, How It Works, Projects, Skill Passport
  const navLinks = [
    {
      id: 'home',
      label: t('navigation.home', 'Home'),
      type: 'home',
      path: '/',
      isActive: location.pathname === '/' && !activeSection,
    },
    {
      id: 'who-is-it-for',
      label: t('landing.whoIsItForTitle', 'Who It Is For'),
      type: 'section',
      idVal: 'who-is-it-for',
      path: '/#who-is-it-for',
      isActive: location.pathname === '/' && activeSection === 'who-is-it-for',
    },
    {
      id: 'how-it-works',
      label: t('navigation.howItWorks', 'How It Works'),
      type: 'section',
      idVal: 'how-it-works',
      path: '/#how-it-works',
      isActive: location.pathname === '/' && activeSection === 'how-it-works',
    },
    {
      id: 'projects',
      label: t('navigation.projects', 'Projects'),
      type: 'route',
      path: '/projects',
      isActive: location.pathname.startsWith('/projects'),
    },
    {
      id: 'about',
      label: t('navigation.aboutUs', 'About Us'),
      type: 'route',
      path: '/about',
      isActive: location.pathname === '/about',
    },
    {
      id: 'contact',
      label: t('navigation.contactUs', 'Contact Us'),
      type: 'route',
      path: '/contact',
      isActive: location.pathname === '/contact',
    },
  ];

  // Track scroll position & active section on landing page
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);

      if (location.pathname !== '/') {
        setActiveSection('');
        return;
      }

      const scrollPosition = window.scrollY + 140;
      const trackedSections = [
        'who-is-it-for',
        'how-it-works',
      ];

      let current = '';
      for (const id of trackedSections) {
        const element = document.getElementById(id);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            current = id;
            break;
          }
        }
      }

      if (current) {
        setActiveSection(current);
      } else if (window.scrollY < 200) {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Lock body scroll when mobile drawer is open and handle Escape key
  useEffect(() => {
    if (mobileMenuOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setMobileMenuOpen(false);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [mobileMenuOpen]);

  const userDisplayName = user?.name ? user.name.split(' ')[0] : 'User';
  const userRoleLabel =
    user?.role === 'technician'
      ? 'Technician'
      : user?.role === 'epc_company'
      ? 'EPC Contractor'
      : user?.role === 'admin'
      ? 'Admin'
      : 'Member';

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        isScrolled
          ? 'bg-white/85 backdrop-blur-lg border-b border-slate-200/80 shadow-soft'
          : 'bg-white/95 backdrop-blur-sm border-b border-slate-200/60'
      }`}
    >
      <nav
        className="renew-container h-16 sm:h-[68px] flex items-center justify-between"
        role="navigation"
        aria-label="Main Navigation"
      >
        {/* Left: UrjaOrbit Brand Logo */}
        <Link
          to="/"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setActiveSection('');
            }
          }}
          className="flex items-center group shrink-0 focus-ring rounded-xl py-1"
          aria-label="UrjaOrbit Home"
        >
          <img
            src={urjaorbitLogo}
            alt="UrjaOrbit"
            className="h-8 sm:h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03] shrink-0"
          />
        </Link>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-0.5 lg:gap-1 xl:gap-1.5 text-xs lg:text-[13px] xl:text-sm font-semibold min-w-0">
          {navLinks.map((item) => {
            const isCurrent = item.isActive;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) =>
                  handleNavClick(e, {
                    type: item.type,
                    path: item.path,
                    id: item.idVal,
                  })
                }
                className={`relative px-2.5 lg:px-3 py-1.5 rounded-xl transition-all duration-150 flex items-center whitespace-nowrap shrink-0 focus-ring cursor-pointer select-none ${
                  isCurrent
                    ? 'text-emerald-700 bg-emerald-50/90 font-bold shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-semibold'
                }`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Authentication, Profile Actions & Global Language Selector */}
        <div className="hidden md:flex items-center gap-2 lg:gap-2.5 xl:gap-3 shrink-0">
          {/* Global Language Selector — Homepage only */}
          {location.pathname === '/' && <LanguageSelector />}

          {isAuthenticated ? (
            <div className="flex items-center gap-2 sm:gap-2.5">
              <NotificationDropdown />

              <Link
                to={getDashboardRoute()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200/80 shadow-2xs transition-colors focus-ring"
              >
                <LayoutDashboard size={15} />
                <span>{t('navigation.dashboard', 'Dashboard')}</span>
              </Link>

              {/* User Profile Pill */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <img
                  src={
                    user?.profilePhoto ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                      user?.name || 'User'
                    )}&backgroundColor=059669`
                  }
                  alt={user?.name || 'User avatar'}
                  className="w-8 h-8 rounded-full border border-slate-200 object-cover ring-2 ring-emerald-500/10 shrink-0"
                />
                <div className="hidden lg:block text-left pr-1">
                  <span className="block text-xs font-bold text-slate-800 leading-tight truncate max-w-[100px]">
                    {userDisplayName}
                  </span>
                  <span className="block text-[10px] text-emerald-600 font-semibold leading-tight truncate">
                    {userRoleLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  title={t('navigation.logout', 'Logout')}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer focus-ring"
                  aria-label={t('navigation.logout', 'Logout')}
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors focus-ring"
              >
                {t('navigation.login', 'Login')}
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 btn-primary-gradient text-white rounded-xl text-xs font-bold transition-all focus-ring"
              >
                <span>{t('navigation.getStarted', 'Get Started')}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-1.5">
          {isAuthenticated && <NotificationDropdown />}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl focus-ring transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer with AnimatePresence */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs md:hidden"
              aria-hidden="true"
            />

            {/* Mobile Drawer Content */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-50 md:hidden bg-white border-b border-slate-200/90 shadow-xl px-4 py-4 space-y-3"
            >
              {/* Primary Mobile Navigation Links */}
              <div className="space-y-1">
                {navLinks.map((item) => {
                  const isCurrent = item.isActive;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) =>
                        handleNavClick(e, {
                          type: item.type,
                          path: item.path,
                          id: item.idVal,
                        })
                      }
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center min-h-[44px] cursor-pointer focus-ring ${
                        isCurrent
                          ? 'text-emerald-700 bg-emerald-50 font-bold'
                          : 'text-slate-700 hover:text-emerald-700 hover:bg-slate-50'
                      }`}
                      aria-current={isCurrent ? 'page' : undefined}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Mobile Auth & Language Actions Strip */}
              <div className="pt-3 border-t border-slate-200/80 space-y-3">
                {/* Mobile Language Selector — Homepage only */}
                {location.pathname === '/' && <LanguageSelector variant="mobile" />}

                {isAuthenticated ? (
                  <div className="space-y-2">
                    {/* User Mini Banner */}
                    <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-200/70 mb-2">
                      <img
                        src={
                          user?.profilePhoto ||
                          `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                            user?.name || 'User'
                          )}&backgroundColor=059669`
                        }
                        alt={user?.name || 'User'}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-800 truncate">
                          {user?.name}
                        </div>
                        <div className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">
                          {userRoleLabel}
                        </div>
                      </div>
                    </div>

                    <Link
                      to={getDashboardRoute()}
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs sm:text-sm min-h-[44px] shadow-xs hover:bg-emerald-700 active:bg-emerald-800 transition-colors focus-ring"
                    >
                      <LayoutDashboard size={16} />
                      <span>{t('navigation.dashboard', 'Go to Dashboard')}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs sm:text-sm font-semibold min-h-[44px] transition-colors cursor-pointer focus-ring"
                    >
                      <LogOut size={16} />
                      <span>{t('navigation.logout', 'Logout')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link
                      to="/register?role=epc_company"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center px-4 py-2.5 min-h-[44px] flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs shadow-xs transition-colors focus-ring"
                    >
                      <Building2 size={15} className="text-emerald-400 shrink-0" />
                      <span>{t('landing.findTalentCta', 'Hire Skilled Technicians')}</span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                        EPC
                      </span>
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center px-4 py-2.5 min-h-[44px] flex items-center justify-center border border-slate-300 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-50 active:bg-slate-100 transition-colors focus-ring"
                      >
                        {t('navigation.login', 'Login')}
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center px-4 py-2.5 min-h-[44px] flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-2xs transition-colors focus-ring"
                      >
                        {t('navigation.getStarted', 'Get Started')}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
