import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Compass, Building2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FinalCTASection = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isCompany } = useAuth();

  return (
    <section className="py-16 sm:py-20 lg:py-16 xl:py-20 forest-navy-surface text-white relative border-t border-lime-400/20 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 sm:space-y-6 reveal-on-scroll relative z-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-300 bg-lime-400/10 px-3.5 py-1 rounded-full border border-lime-400/30">
          {t('landing.getStartedToday', 'Get Started Today')}
        </span>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight max-w-2xl mx-auto">
          {t('landing.finalCtaTitle', 'Ready to Build with UrjaOrbit?')}
        </h2>

        <p className="text-xs sm:text-sm lg:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          {t('landing.finalCtaSubtitle', 'Create your free account to hire verified renewable energy talent or explore active solar, wind, and BESS projects.')}
        </p>

        {/* Dual Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5 pt-2 sm:pt-3">
          <Link
            to={isAuthenticated && isCompany ? '/epc/technicians' : '/register?role=epc_company'}
            className="w-full sm:w-auto px-7 py-3.5 min-h-[46px] bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-900 font-bold rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2.5 focus-ring border border-white group"
          >
            <Building2 size={16} className="text-emerald-700 group-hover:scale-110 transition-transform shrink-0" />
            <span>{t('landing.findTalentCta', 'Hire Skilled Technicians')}</span>
            <ArrowRight size={14} className="text-slate-600 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all shrink-0" />
          </Link>

          <Link
            to="/projects"
            className="w-full sm:w-auto px-7 py-3.5 min-h-[48px] btn-lime-accent font-bold rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2 focus-ring group"
          >
            <Compass size={16} className="group-hover:rotate-45 transition-transform shrink-0" />
            <span>{t('landing.findWorkCta', 'Find Opportunities')}</span>
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FinalCTASection;
