import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Wrench,
  Building2,
  ArrowRight,
  Compass,
  User,
  ShieldCheck,
  Award,
  Search,
  PlusCircle,
  Users,
  Target,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const TwoSidedValueSection = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isCompany } = useAuth();
  const [activeTab, setActiveTab] = useState('technician'); // 'technician' | 'epc'

  const technicianCapabilities = [
    {
      title: t('landing.techCap1Title', 'Build Profile'),
      desc: t('landing.techCap1Desc', 'Add skills and experience.'),
      icon: User,
    },
    {
      title: t('landing.techCap2Title', 'Verify Skills'),
      desc: t('landing.techCap2Desc', 'Upload certificates and complete assessments.'),
      icon: ShieldCheck,
    },
    {
      title: t('landing.techCap3Title', 'Get Skill Passport'),
      desc: t('landing.techCap3Desc', 'Share verified credentials.'),
      icon: Award,
    },
    {
      title: t('landing.techCap4Title', 'Find Opportunities'),
      desc: t('landing.techCap4Desc', 'Discover projects and track applications.'),
      icon: Search,
    },
  ];

  const epcCapabilities = [
    {
      title: t('landing.epcCap1Title', 'Post Projects'),
      desc: t('landing.epcCap1Desc', 'Define project requirements.'),
      icon: PlusCircle,
    },
    {
      title: t('landing.epcCap2Title', 'Find Technicians'),
      desc: t('landing.epcCap2Desc', 'Discover skilled workers.'),
      icon: Users,
    },
    {
      title: t('landing.epcCap3Title', 'Review Matches'),
      desc: t('landing.epcCap3Desc', 'Compare skills and suitability.'),
      icon: Target,
    },
    {
      title: t('landing.epcCap4Title', 'Hire & Manage'),
      desc: t('landing.epcCap4Desc', 'Coordinate your workforce.'),
      icon: LayoutDashboard,
    },
  ];

  return (
    <section
      id="who-is-it-for"
      className="py-12 sm:py-16 lg:py-16 xl:py-20 bg-white text-slate-900 border-b border-slate-200/80 scroll-mt-[70px]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-on-scroll">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 lg:mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {t('landing.whoIsItForBadge', 'Two-Sided Platform')}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-2.5 tracking-tight">
            {t('landing.whoIsItForTitle', 'Who Is UrjaOrbit For?')}
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-slate-600 mt-2 sm:mt-2.5 leading-relaxed">
            {t(
              'landing.whoIsItForSubtitle',
              'Connecting skilled renewable-energy technicians with trusted EPC companies.'
            )}
          </p>

          {/* Segmented Control Tabs */}
          <div className="mt-5 sm:mt-6 max-w-xs sm:max-w-sm mx-auto grid grid-cols-2 p-1.5 bg-emerald-50/80 rounded-2xl border border-emerald-200/70 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab('technician')}
              className={`w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'technician'
                  ? 'btn-primary-gradient text-white'
                  : 'text-slate-600 hover:text-emerald-800 hover:bg-white/70'
              }`}
            >
              <Wrench size={15} className={activeTab === 'technician' ? 'text-lime-200' : 'text-slate-500'} />
              <span>{t('navigation.technicians', 'Technicians')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('epc')}
              className={`w-full py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === 'epc'
                  ? 'bg-orbit-navy text-white shadow-soft'
                  : 'text-slate-600 hover:text-orbit-navy hover:bg-white/70'
              }`}
            >
              <Building2
                size={15}
                className={activeTab === 'epc' ? 'text-lime-400' : 'text-slate-500'}
              />
              <span>{t('navigation.epcCompanies', 'EPC Companies')}</span>
            </button>
          </div>
        </div>

        {/* Selected Audience Panel */}
        <div className="max-w-4xl xl:max-w-5xl mx-auto w-full min-w-0">
          {activeTab === 'technician' ? (
            /* TECHNICIAN CONTENT PANEL */
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200/70 shadow-soft card-lift w-full min-w-0">
              {/* Header: Icon + Audience Badge */}
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-2xs shrink-0">
                  <Wrench size={17} />
                </div>
                <span className="text-xs font-bold font-mono text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80">
                  {t('navigation.technicians', 'Technicians')}
                </span>
              </div>

              {/* Title & Description */}
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-orbit-navy tracking-tight leading-snug">
                  {t('landing.forTechniciansTitle', 'For Renewable Energy Technicians')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {t(
                    'landing.forTechniciansDesc',
                    'Build your profile, verify your skills, and find projects.'
                  )}
                </p>
              </div>

              {/* 2-column capability grid on tablet/desktop */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {technicianCapabilities.map((item, idx) => {
                  const CapIcon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-orbit-offwhite border border-slate-200/80 hover:border-emerald-300/80 hover:bg-emerald-50/40 flex items-start gap-3 transition-all"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white text-emerald-700 flex items-center justify-center border border-emerald-200/80 shadow-2xs shrink-0">
                        <CapIcon size={17} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-orbit-navy tracking-tight leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action CTA */}
              <div className="mt-6">
                <Link
                  to="/projects"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] btn-primary-gradient text-white rounded-xl text-xs sm:text-sm font-bold transition-all focus-ring group"
                >
                  <Compass size={16} className="group-hover:rotate-45 transition-transform shrink-0" />
                  <span>{t('landing.exploreOpportunities', 'Explore Projects')}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                </Link>
              </div>
            </div>
          ) : (
            /* EPC COMPANIES CONTENT PANEL */
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-soft card-lift w-full min-w-0">
              {/* Header: Icon + Audience Badge */}
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl bg-orbit-navy text-lime-400 flex items-center justify-center border border-slate-800 shadow-2xs shrink-0">
                  <Building2 size={17} />
                </div>
                <span className="text-xs font-bold font-mono text-orbit-navy bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  {t('navigation.epcCompanies', 'EPC Companies')}
                </span>
              </div>

              {/* Title & Description */}
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-orbit-navy tracking-tight leading-snug">
                  {t('landing.forEpcTitle', 'For Renewable Energy Companies')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  {t(
                    'landing.forEpcDesc',
                    'Find skilled technicians, hire suitable teams, and manage project deployment.'
                  )}
                </p>
              </div>

              {/* 2-column capability grid on tablet/desktop */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {epcCapabilities.map((item, idx) => {
                  const CapIcon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-orbit-offwhite border border-slate-200/80 hover:border-emerald-300/80 hover:bg-emerald-50/40 flex items-start gap-3 transition-all"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white text-emerald-700 flex items-center justify-center border border-emerald-200/80 shadow-2xs shrink-0">
                        <CapIcon size={17} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-orbit-navy tracking-tight leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Action CTA */}
              <div className="mt-6">
                <Link
                  to={isAuthenticated && isCompany ? '/epc/technicians' : '/register?role=epc_company'}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] bg-orbit-navy hover:bg-orbit-deep active:bg-slate-950 text-white rounded-xl text-xs sm:text-sm font-bold shadow-soft hover:shadow-forest-elevated transition-all focus-ring group"
                >
                  <Building2 size={16} className="text-emerald-400 group-hover:scale-105 transition-transform shrink-0" />
                  <span>{t('landing.findSkilledTechnicians', 'Find Technicians')}</span>
                  <ArrowRight size={14} className="text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TwoSidedValueSection;
