import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  QrCode,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const VerifiedSkillsSection = () => {
  const { t } = useTranslation();

  const verificationBenefits = [
    t('landing.benefitStandardizedSkills', 'Standardized Skill Competencies'),
    t('landing.benefitPublicQr', 'Public QR Verification Available'),
    t('landing.benefitFieldAssessments', 'Documented Field Assessments'),
    t('landing.benefitVerificationBadges', 'Transparent Verification Badges'),
  ];

  return (
    <section
      id="verified-skills"
      className="py-14 sm:py-20 lg:py-16 xl:py-20 bg-orbit-offwhite text-slate-900 scroll-mt-[70px] border-b border-emerald-900/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-on-scroll">
        {/* Section Header */}
        <div className="text-center max-w-2xl sm:max-w-3xl mx-auto mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {t('landing.trustBadge', 'Trust & Verification')}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 mt-2.5 tracking-tight">
            {t('skillPassport.title', 'Digital Skill Passport')}
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-slate-600 mt-2 sm:mt-2.5 leading-relaxed max-w-xl mx-auto">
            {t(
              'landing.skillPassportDesc',
              'Share verified skills, certifications, and project experience through one digital passport.'
            )}
          </p>
        </div>

        {/* Single Unified Skill Passport Showcase */}
        <div className="max-w-5xl lg:max-w-6xl mx-auto w-full min-w-0 bg-gradient-to-br from-emerald-50/50 via-white to-slate-50 rounded-3xl border border-emerald-100/90 p-5 sm:p-8 lg:p-8 xl:p-10 shadow-soft">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-8 xl:gap-10 items-center w-full min-w-0">
            {/* Left: Credential Summary & Verification Benefits */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-4 sm:space-y-5 w-full min-w-0">
              <div className="w-full min-w-0">
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                  {t('landing.verifiedCredentialsHeading', 'Verified Technical Credentials at a Glance')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed max-w-xl">
                  {t(
                    'landing.verifiedCredentialsDesc',
                    'Help EPC companies review technician credentials and verify eligible Skill Passports through public QR verification.'
                  )}
                </p>
              </div>

              {/* Single Shared Container for Verification Benefits */}
              <div className="w-full min-w-0 rounded-xl sm:rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-100 overflow-hidden shadow-2xs">
                {verificationBenefits.map((benefit, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2.5 sm:py-3 flex items-center gap-2.5 sm:gap-3 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/90">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug min-w-0 flex-1">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              {/* Public QR Verification CTA */}
              <div className="pt-0.5 sm:pt-1 w-full min-w-0">
                <Link
                  to="/verify/skill-passport"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 btn-primary-gradient text-white font-bold rounded-xl text-xs sm:text-sm transition-all focus-ring group"
                >
                  <QrCode size={16} className="shrink-0" />
                  <span>{t('landing.verifyPassportCta', 'Verify Any Skill Passport')}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform shrink-0" />
                </Link>
              </div>
            </div>

            {/* Right: Skill Passport Preview Card */}
            <div className="lg:col-span-5 w-full min-w-0 forest-navy-surface text-white rounded-3xl p-5 sm:p-6 border border-lime-400/25 shadow-forest-elevated card-lift flex flex-col justify-between">
              {/* Header */}
              <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-2.5 pb-3.5 border-b border-white/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-lime-400 flex items-center justify-center font-black text-xs text-orbit-navy shrink-0 shadow-2xs">
                    UO
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                      UrjaOrbit Skill Passport
                    </h5>
                    <span className="text-[10px] text-lime-300 font-mono block mt-0.5">
                      REG-IN-2026-8842
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-lime-300 bg-lime-400/10 px-2.5 py-0.5 rounded-full border border-lime-400/30 shrink-0">
                  {t('landing.passportIssuedBadge', 'Passport Issued')}
                </span>
              </div>

              {/* Technician Details & Skill Score */}
              <div className="py-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h4 className="text-base font-bold text-white leading-snug truncate">
                    Rahul Kumar
                  </h4>
                  <p className="text-xs text-emerald-100/70 mt-0.5 leading-tight truncate">
                    Solar PV Wireman • Level 4
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-mono font-black text-lime-400 leading-none block tabular-nums">
                    92%
                  </span>
                  <span className="text-[9px] font-bold text-emerald-100/70 uppercase tracking-wider block mt-1">
                    {t('landing.skillScoreLabel', 'Skill Score')}
                  </span>
                </div>
              </div>

              {/* Verified Skills Panel with subtle progress bars */}
              <div className="bg-white/[0.06] rounded-2xl border border-white/10 p-3.5 space-y-3">
                {[
                  { name: 'Solar Installation', score: '92%', pct: 92, verified: true },
                  { name: 'PV DC Wiring', score: '88%', pct: 88, verified: true },
                  { name: 'Electrical Safety (LOTO)', score: '95%', pct: 95, verified: true },
                ].map((skill, sIdx) => (
                  <div key={sIdx} className="space-y-1.5 text-[11px] sm:text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white font-medium truncate min-w-0 flex-1">
                        {skill.name}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-lime-300 font-bold tabular-nums">
                          {skill.score}
                        </span>
                        {skill.verified && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded-full border border-emerald-400/30">
                            <CheckCircle2 size={10} className="shrink-0 text-lime-400" />
                            <span>{t('common.verified', 'Verified')}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400"
                        style={{ width: `${skill.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Public Verification Status Footer */}
              <div className="mt-3.5 sm:mt-4 pt-3 pb-0.5 border-t border-slate-800/80 flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                <QrCode size={14} className="text-emerald-400 shrink-0" />
                <span>{t('landing.publicVerification', 'Public Verification')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VerifiedSkillsSection;
