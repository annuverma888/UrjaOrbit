import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Target,
  Eye,
  Wrench,
  Building2,
  Sun,
  Wind,
  BatteryCharging,
  ArrowRight,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

const AboutPage = () => {
  const { t } = useTranslation();

  const highlights = [
    {
      icon: Wrench,
      title: t('about.forTechTitle', 'For Renewable Technicians'),
      desc: t(
        'about.forTechDesc',
        'Build a structured profile, verify practical skills through assessments and certificates, and connect with active solar, wind, and storage projects.'
      ),
    },
    {
      icon: Building2,
      title: t('about.forEpcTitle', 'For EPC Companies'),
      desc: t(
        'about.forEpcDesc',
        'Post project requirements, match with qualified field professionals faster, review verified credentials, and coordinate site teams from one place.'
      ),
    },
    {
      icon: Sun,
      title: t('about.sectorsTitle', 'Focused on Clean Energy'),
      desc: t(
        'about.sectorsDesc',
        'Purpose-built for India’s growing renewable energy ecosystem—covering Solar PV, Wind Energy, Battery Energy Storage Systems (BESS), and Hybrid installations.'
      ),
    },
  ];

  const sectors = [
    { icon: Sun, label: 'Solar PV' },
    { icon: Wind, label: 'Wind Energy' },
    { icon: BatteryCharging, label: 'BESS & Hybrid' },
  ];

  return (
    <div className="min-h-screen bg-orbit-offwhite text-slate-900 flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Hero Header */}
        <section className="relative w-full hero-surface border-b border-emerald-900/10 overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-[380px] h-[380px] rounded-full energy-glow-orb blur-3xl animate-aurora"
            aria-hidden="true"
          />
          <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20 text-center space-y-5 animate-fade-in-up">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200">
              {t('about.badge', 'About Us')}
            </span>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-orbit-navy tracking-[-0.025em] leading-[1.18] max-w-3xl mx-auto">
              {t('about.title', 'About')}{' '}
              <span className="text-energy-gradient pb-1">UrjaOrbit</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-[1.7] max-w-2xl mx-auto">
              {t(
                'about.intro',
                'UrjaOrbit is a smart digital platform that connects skilled renewable energy professionals with EPC companies and renewable energy projects through skill verification, intelligent matching, and digital skill passports.'
              )}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {sectors.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 bg-white border border-emerald-200/80 px-3 py-1.5 rounded-full shadow-2xs"
                >
                  <Icon size={14} className="text-emerald-600 shrink-0" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 reveal-on-scroll">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="kpi-card bg-orbit-offwhite p-6 sm:p-8 rounded-3xl border border-emerald-100 shadow-2xs card-lift space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-2xs">
                  <Target size={20} />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-orbit-navy tracking-tight">
                  {t('about.missionTitle', 'Our Mission')}
                </h2>
                <p className="text-sm text-slate-600 leading-[1.7]">
                  {t(
                    'about.missionDesc',
                    'To bridge the renewable energy workforce gap by giving skilled technicians a trusted digital identity and helping EPC companies mobilize project-ready talent quickly and transparently.'
                  )}
                </p>
              </div>

              <div className="kpi-card bg-orbit-offwhite p-6 sm:p-8 rounded-3xl border border-emerald-100 shadow-2xs card-lift space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orbit-navy text-lime-400 flex items-center justify-center shadow-2xs">
                  <Eye size={20} />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-orbit-navy tracking-tight">
                  {t('about.visionTitle', 'Our Vision')}
                </h2>
                <p className="text-sm text-slate-600 leading-[1.7]">
                  {t(
                    'about.visionDesc',
                    'To become the most reliable talent platform powering the clean energy transition—where every certified technician finds meaningful work and every renewable project succeeds with the right team.'
                  )}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* What We Do */}
        <section className="py-12 sm:py-16 lg:py-20 bg-orbit-offwhite border-b border-emerald-900/10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 reveal-on-scroll space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {t('about.whatWeDoBadge', 'What We Do')}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-orbit-navy tracking-tight">
                {t('about.whatWeDoTitle', 'Built for Both Sides of Clean Energy')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {highlights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-2xs card-lift space-y-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/70 flex items-center justify-center">
                      <Icon size={19} />
                    </div>
                    <h3 className="font-display text-base sm:text-lg font-bold text-orbit-navy tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="py-14 sm:py-16 lg:py-20 forest-navy-surface text-white border-t border-lime-400/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 reveal-on-scroll">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              {t('about.ctaTitle', 'Connecting Skilled Talent. Powering a Greener Future.')}
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-emerald-100/80">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-lime-400" />
                <span>{t('about.pillar1', 'Verified Skills')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-lime-400" />
                <span>{t('about.pillar2', 'Intelligent Matching')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-lime-400" />
                <span>{t('about.pillar3', 'Faster Mobilization')}</span>
              </span>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/projects"
                className="w-full sm:w-auto px-6 py-3 min-h-[46px] btn-lime-accent font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 focus-ring group"
              >
                <Compass size={16} />
                <span>{t('navigation.projects', 'Explore Projects')}</span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/contact"
                className="w-full sm:w-auto px-6 py-3 min-h-[46px] bg-white hover:bg-slate-100 text-orbit-navy font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 focus-ring transition-colors"
              >
                <span>{t('navigation.contactUs', 'Contact Us')}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
