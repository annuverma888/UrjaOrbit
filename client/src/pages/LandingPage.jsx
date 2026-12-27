import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  Building2,
  ArrowRight,
  CheckCircle2,
  Users,
  Compass,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import TwoSidedValueSection from '../components/landing/TwoSidedValueSection';
import WorkflowSection from '../components/landing/WorkflowSection';
import FinalCTASection from '../components/landing/FinalCTASection';
import heroImg from '../assets/renewable-hero.jpg';

const LandingPage = () => {
  const { t } = useTranslation();
  const { isCompany, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col overflow-x-hidden">
      <div id="homepage" className="flex flex-col flex-1 w-full">
        <Navbar />

        <main className="flex-1 w-full">
          {/* 1. HERO SECTION */}
          <section className="relative w-full hero-surface border-b border-emerald-900/10 overflow-hidden">
            {/* Subtle drifting ambient renewable-energy light fields */}
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full energy-glow-orb blur-3xl animate-aurora"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-32 -left-24 w-[360px] h-[360px] rounded-full energy-glow-orb blur-3xl animate-aurora delay-200"
              aria-hidden="true"
            />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-16 xl:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 xl:gap-14 items-center">
                {/* LEFT COLUMN: Hero text and CTAs */}
                <div className="lg:col-span-7 text-left space-y-6 animate-fade-in-up">
                  <div className="space-y-4 sm:space-y-5">
                    {/* Main Headline — explicit responsive line-height so sm:text-4xl never overrides lg/xl leading */}
                    <h1 className="font-display text-3xl leading-[1.2] sm:text-4xl sm:leading-[1.2] lg:text-[2.85rem] lg:leading-[1.18] xl:text-[3.35rem] xl:leading-[1.18] font-extrabold text-orbit-navy tracking-[-0.025em] max-w-2xl">
                      {(() => {
                        const heading = t('landing.heroHeading', 'Connecting Skills with Clean Energy');
                        if (heading.includes('Clean Energy')) {
                          const [before] = heading.split('Clean Energy');
                          return (
                            <>
                              <span className="block">{before.trim()}</span>
                              <span className="block text-energy-gradient pb-2.5 -mb-2.5">Clean Energy</span>
                            </>
                          );
                        }
                        return heading;
                      })()}
                    </h1>

                    {/* Editorial Tagline Accent */}
                    <p className="border-l-[3px] border-lime-500 pl-3.5 py-0.5 text-[15px] sm:text-base lg:text-[1.08rem] font-semibold tracking-[-0.01em] leading-snug text-emerald-900 max-w-lg">
                      {t('landing.heroSubheading', 'Connecting Skilled Talent. Powering a Greener Future.')}
                    </p>
                  </div>

                  {/* Supporting Description */}
                  <p className="text-[15px] sm:text-base text-slate-600 leading-[1.7] font-normal max-w-[46ch]">
                    {t('landing.heroSubtitle', 'UrjaOrbit connects skilled renewable energy professionals with EPC companies. Find the right talent, explore job opportunities, and grow together.')}
                  </p>

                  {/* Primary & Secondary CTAs with Strengthened EPC CTA */}
                  <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5">
                    {/* EPC Hiring CTA - Deep Navy with Vibrant Lime Accent */}
                    <Link
                      to={isAuthenticated && isCompany ? '/epc/technicians' : '/register?role=epc_company'}
                      className="px-6 py-3.5 min-h-[48px] bg-orbit-navy hover:bg-orbit-deep active:bg-slate-950 text-white rounded-xl text-sm font-bold shadow-soft hover:shadow-forest-elevated transition-all flex items-center justify-center gap-2.5 focus-ring border border-emerald-500/20 group"
                    >
                      <Building2 size={17} className="text-lime-400 group-hover:scale-110 transition-transform shrink-0" />
                      <span>{t('landing.findTalentCta', 'Hire Skilled Technicians')}</span>
                      <span className="text-[10px] font-bold text-lime-300 bg-emerald-950/90 border border-lime-500/35 px-2 py-0.5 rounded-md ml-0.5">
                        EPC
                      </span>
                      <ArrowRight size={15} className="text-slate-400 group-hover:text-lime-300 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>

                    {/* Technician Opportunities CTA */}
                    <Link
                      to="/projects"
                      className="px-6 py-3.5 min-h-[48px] btn-primary-gradient text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 focus-ring group"
                    >
                      <Compass size={17} className="group-hover:rotate-45 transition-transform shrink-0" />
                      <span>{t('landing.findWorkCta', 'Find Opportunities')}</span>
                      <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </Link>
                  </div>

                  {/* Micro trust cues */}
                  <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-3 sm:gap-5 text-[11px] sm:text-xs text-slate-500 font-medium">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      <span>{t('skillPassport.verifiedCompetencies', 'Standardized Technical Skills')}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      <span>{t('landing.step3Title', 'Direct Project Mobilization')}</span>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Clean modern image container with soft lime-emerald aura */}
                <div className="lg:col-span-5 relative mt-2 lg:mt-0 animate-fade-in-up delay-100">
                  <div
                    className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-emerald-500/20 via-transparent to-lime-400/25 blur-xl opacity-80"
                    aria-hidden="true"
                  />
                  <div className="relative rounded-3xl overflow-hidden border border-emerald-200/80 shadow-forest-elevated bg-orbit-navy ring-1 ring-orbit-navy/5 group">
                    <img
                      src={heroImg}
                      alt="Renewable energy field operations - solar and wind technicians"
                      className="w-full h-[250px] sm:h-[350px] lg:h-[370px] xl:h-[420px] object-cover object-center group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                      loading="eager"
                      fetchPriority="high"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-orbit-navy/85 via-orbit-navy/15 to-transparent pointer-events-none" />

                    <div className="animate-float-slow absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-4 bg-white/95 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-emerald-100/90 shadow-soft flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-600 to-lime-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                          <ShieldCheck size={16} />
                        </div>
                        <div>
                          <div className="font-bold text-orbit-navy text-[11px] sm:text-xs">Verified Field Workforce</div>
                          <div className="text-[10px] sm:text-[11px] text-slate-500">Solar PV, Wind & Substation Specialists</div>
                        </div>
                      </div>
                      <span className="text-[9px] sm:text-[10px] font-bold text-emerald-800 bg-lime-100/90 px-2.5 py-0.5 rounded-full border border-lime-300/80 shrink-0">
                        Verified Credentials
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. WHO IS IT FOR? (Single tabbed overview for Technicians & EPC Companies) */}
          <TwoSidedValueSection />

          {/* 3. HOW IT WORKS (Simple Two-Sided Workflow) */}
          <WorkflowSection />

          {/* 4. FINAL CTA */}
          <FinalCTASection />
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
