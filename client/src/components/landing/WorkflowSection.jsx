import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  User,
  Award,
  ShieldCheck,
  Search,
  Briefcase,
  PlusCircle,
  Users,
  Target,
  UserCheck,
  LayoutDashboard,
} from 'lucide-react';

const WorkflowSection = () => {
  const { t } = useTranslation();
  const [activeWorkflow, setActiveWorkflow] = useState('epc'); // 'epc' | 'technician'

  const technicianSteps = [
    {
      num: '01',
      title: t('landing.stepTech1Title', 'Create Profile'),
      desc: t('landing.stepTech1Desc', 'Add your skills, experience, and location.'),
      icon: User,
    },
    {
      num: '02',
      title: t('landing.stepTech2Title', 'Add Skills & Certifications'),
      desc: t('landing.stepTech2Desc', 'Upload certificates and list your skills.'),
      icon: Award,
    },
    {
      num: '03',
      title: t('landing.stepTech3Title', 'Verify Skills'),
      desc: t('landing.stepTech3Desc', 'Complete assessments to verify your skills.'),
      icon: ShieldCheck,
    },
    {
      num: '04',
      title: t('landing.stepTech4Title', 'Find Projects'),
      desc: t('landing.stepTech4Desc', 'Explore suitable renewable energy projects.'),
      icon: Search,
    },
    {
      num: '05',
      title: t('landing.stepTech5Title', 'Apply & Get Hired'),
      desc: t('landing.stepTech5Desc', 'Apply for projects and track your applications.'),
      icon: Briefcase,
    },
  ];

  const epcSteps = [
    {
      num: '01',
      title: t('landing.stepEpc1Title', 'Post Project'),
      desc: t('landing.stepEpc1Desc', 'Add project details and required skills.'),
      icon: PlusCircle,
    },
    {
      num: '02',
      title: t('landing.stepEpc2Title', 'Find Technicians'),
      desc: t('landing.stepEpc2Desc', 'Discover suitable skilled technicians.'),
      icon: Users,
    },
    {
      num: '03',
      title: t('landing.stepEpc3Title', 'Review & Match'),
      desc: t('landing.stepEpc3Desc', 'Compare skills and matching scores.'),
      icon: Target,
    },
    {
      num: '04',
      title: t('landing.stepEpc4Title', 'Hire'),
      desc: t('landing.stepEpc4Desc', 'Select technicians for your project.'),
      icon: UserCheck,
    },
    {
      num: '05',
      title: t('landing.stepEpc5Title', 'Manage Workforce'),
      desc: t('landing.stepEpc5Desc', 'Coordinate your hired team.'),
      icon: LayoutDashboard,
    },
  ];

  const currentSteps = activeWorkflow === 'epc' ? epcSteps : technicianSteps;

  return (
    <section
      id="how-it-works"
      className="py-14 sm:py-20 lg:py-16 xl:py-20 forest-navy-surface text-white border-b border-emerald-900/50 scroll-mt-[70px] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-on-scroll relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10 lg:mb-12">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lime-300 bg-emerald-950/70 px-3 py-1 rounded-full border border-lime-400/30">
            {t('navigation.howItWorks', 'How It Works')}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mt-3 tracking-tight">
            {t('landing.howItWorksTitle', 'How UrjaOrbit Works')}
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-emerald-100/80 mt-2.5 leading-relaxed">
            {t('landing.howItWorksSubtitle', 'Connect skilled technicians with renewable energy projects through verified skills and smarter hiring.')}
          </p>

          {/* Workflow Toggle Buttons */}
          <div className="mt-5 sm:mt-6 inline-flex p-1.5 bg-white/[0.07] rounded-2xl border border-white/15 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setActiveWorkflow('epc')}
              className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeWorkflow === 'epc'
                  ? 'btn-lime-accent'
                  : 'text-emerald-100/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <Users size={16} className={activeWorkflow === 'epc' ? 'text-orbit-navy' : 'text-emerald-300'} />
              <span>{t('landing.epcWorkflowTab', 'EPC Workflow')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveWorkflow('technician')}
              className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeWorkflow === 'technician'
                  ? 'btn-lime-accent'
                  : 'text-emerald-100/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <User size={16} className={activeWorkflow === 'technician' ? 'text-orbit-navy' : 'text-emerald-300'} />
              <span>{t('landing.techWorkflowTab', 'Technician Workflow')}</span>
            </button>
          </div>
        </div>

        {/* Workflow Steps Container */}
        <div className="space-y-3 sm:space-y-4">
          {/* Journey Header */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-lime-300 truncate">
              {activeWorkflow === 'epc'
                ? t('landing.epcWorkflowTab', 'EPC Workflow')
                : t('landing.techWorkflowTab', 'Technician Workflow')}
            </span>
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-emerald-100/70">
              <span>
                {activeWorkflow === 'epc'
                  ? t('landing.epcFlowBadge', 'Post → Match → Review → Hire → Manage')
                  : t('landing.techFlowBadge', 'Profile → Skills → Verify → Projects → Hired')}
              </span>
            </div>
          </div>

          {/* MOBILE LAYOUT (< 768px): Compact Horizontal Rows */}
          <div className="block md:hidden bg-white/[0.06] backdrop-blur-sm rounded-2xl border border-white/10 divide-y divide-white/10 overflow-hidden">
            {currentSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  className="p-3.5 flex items-start gap-3 hover:bg-white/[0.06] transition-colors"
                >
                  <div className="relative shrink-0 mt-0.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-lime-300 flex items-center justify-center border border-lime-400/30">
                      <Icon size={16} />
                    </div>
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-lime-400 text-orbit-navy text-[9px] font-mono font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-emerald-100/75 mt-0.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TABLET & DESKTOP LAYOUT (>= 768px): Responsive Grid Cards */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-5 gap-3.5 xl:gap-4">
            {currentSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  className="bg-white/[0.06] backdrop-blur-sm p-5 lg:p-4 xl:p-5 rounded-2xl border border-white/12 hover:border-lime-400/50 hover:bg-white/[0.09] transition-all duration-200 flex flex-col justify-between group min-w-0"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3.5">
                      <span className="text-xs font-bold font-mono text-lime-300 bg-lime-400/10 px-2.5 py-0.5 rounded-full border border-lime-400/30">
                        {t('landing.stepLabel', 'Step')} {step.num}
                      </span>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-lime-300 border border-emerald-400/30 flex items-center justify-center mb-3.5 group-hover:bg-lime-400 group-hover:text-orbit-navy group-hover:border-lime-400 transition-colors">
                      <Icon size={18} />
                    </div>

                    <h3 className="text-sm sm:text-base lg:text-[15px] xl:text-base font-bold text-white tracking-tight leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs text-emerald-100/75 mt-1.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkflowSection;
