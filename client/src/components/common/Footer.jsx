import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import urjaorbitLogoDark from '../../assets/urjaorbit-logo-dark.png';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="forest-navy-surface text-slate-300/85 border-t border-lime-400/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center group focus-ring rounded-xl py-0.5"
              aria-label="UrjaOrbit Home"
            >
              <img
                src={urjaorbitLogoDark}
                alt="UrjaOrbit"
                className="h-9 w-auto object-contain transition-opacity duration-200 group-hover:opacity-90"
              />
            </Link>

            <p className="text-xs leading-relaxed text-slate-300/80 max-w-sm">
              Connecting skilled renewable energy professionals with trusted EPC projects.
            </p>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t('navigation.platform', 'Platform')}
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/projects" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.projects', 'Projects')}
                </Link>
              </li>
              <li>
                <a href="/#who-is-it-for" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('landing.whoIsItForTitle', 'Who Is UrjaOrbit For?')}
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.howItWorks', 'How It Works')}
                </a>
              </li>
              <li>
                <Link to="/about" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.aboutUs', 'About Us')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.contactUs', 'Contact Us')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Technicians */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t('navigation.technicians', 'Technicians')}
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/register?role=technician" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.getStarted', 'Register')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.login', 'Sign In')}
                </Link>
              </li>
              <li>
                <Link to="/technician/assessments" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.assessments', 'Assessments')}
                </Link>
              </li>
            </ul>
          </div>

          {/* EPC Companies */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              {t('navigation.epcCompanies', 'EPC Companies')}
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/register?role=epc_company" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.getStarted', 'Register')}
                </Link>
              </li>
              <li>
                <Link to="/epc/technicians" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.findTechnicians', 'Find Technicians')}
                </Link>
              </li>
              <li>
                <Link to="/epc/post-project" className="hover:text-lime-300 transition-colors focus-ring rounded">
                  {t('navigation.postProject', 'Post Project')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} UrjaOrbit. All rights reserved.</p>
          <a href="mailto:support@urjaorbit.in" className="hover:text-lime-300 transition-colors">
            support@urjaorbit.in
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
