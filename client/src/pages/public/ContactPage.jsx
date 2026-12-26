import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Mail,
  Wrench,
  Building2,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';

const ContactPage = () => {
  const { t } = useTranslation();

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'technician',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError(t('contact.validationError', 'Please fill in your name, email address, and message.'));
      return;
    }

    const emailSubject = form.subject.trim() || `UrjaOrbit Inquiry from ${form.name.trim()}`;
    const emailBody = [
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Role: ${form.role === 'epc_company' ? 'EPC Company' : form.role === 'technician' ? 'Technician' : 'General'}`,
      '',
      form.message.trim(),
    ].join('\n');

    setSubmitted(true);
    setError('');
    window.location.href = `mailto:support@urjaorbit.in?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
  };

  const handleReset = () => {
    setForm({ name: '', email: '', role: 'technician', subject: '', message: '' });
    setSubmitted(false);
    setError('');
  };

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
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20 text-center space-y-4 animate-fade-in-up">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200">
              {t('contact.badge', 'Get in Touch')}
            </span>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-orbit-navy tracking-[-0.025em] leading-[1.18]">
              {t('contact.title', 'Contact')}{' '}
              <span className="text-energy-gradient pb-1">UrjaOrbit</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-[1.7] max-w-xl mx-auto">
              {t(
                'contact.subtitle',
                'Have a question about accounts, projects, or partnerships? Send us a message and our team will be glad to help.'
              )}
            </p>
          </div>
        </section>

        {/* Contact Grid */}
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Contact Info Cards */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white rounded-2xl p-6 border border-slate-200/85 shadow-2xs card-lift flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shrink-0">
                    <Mail size={18} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-sm font-bold text-orbit-navy">
                      {t('contact.emailTitle', 'Email Support')}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t('contact.emailDesc', 'For platform help, feedback, and inquiries.')}
                    </p>
                    <a
                      href="mailto:support@urjaorbit.in"
                      className="inline-block mt-2 text-sm font-bold text-emerald-700 hover:text-emerald-800 hover:underline break-all"
                    >
                      support@urjaorbit.in
                    </a>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200/85 shadow-2xs card-lift flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/70 flex items-center justify-center shrink-0">
                    <Wrench size={18} />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-bold text-orbit-navy">
                      {t('contact.techSupportTitle', 'For Technicians')}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {t(
                        'contact.techSupportDesc',
                        'Support with profiles, skill assessments, certificate verification, and project applications.'
                      )}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200/85 shadow-2xs card-lift flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-orbit-navy text-lime-400 flex items-center justify-center shrink-0">
                    <Building2 size={18} />
                  </div>
                  <div>
                    <h2 className="font-display text-sm font-bold text-orbit-navy">
                      {t('contact.epcSupportTitle', 'For EPC Companies')}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {t(
                        'contact.epcSupportDesc',
                        'Assistance with posting renewable projects, technician matching, and workforce hiring.'
                      )}
                    </p>
                  </div>
                </div>

                <div className="forest-navy-surface text-white rounded-2xl p-5 border border-lime-400/20 flex items-center gap-3.5 shadow-soft">
                  <div className="w-9 h-9 rounded-xl bg-lime-400/15 text-lime-300 border border-lime-400/30 flex items-center justify-center shrink-0">
                    <Clock size={17} />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-white">
                      {t('contact.hoursTitle', 'Support Hours')}
                    </div>
                    <div className="text-emerald-100/75 mt-0.5">
                      {t('contact.hoursDesc', 'Monday – Saturday, 9:30 AM – 6:30 PM IST')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Contact Form */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/85 shadow-soft overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-400" />
                <div className="p-6 sm:p-8">
                  <h2 className="font-display text-xl font-extrabold text-orbit-navy tracking-tight">
                    {t('contact.formTitle', 'Send Us a Message')}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    {t('contact.formSubtitle', 'Fill out the form below to open a pre-filled email to our support team.')}
                  </p>

                  {error && (
                    <div
                      role="alert"
                      className="mt-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2"
                    >
                      <AlertCircle size={15} className="text-rose-600 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {submitted ? (
                    <div className="mt-6 p-6 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto">
                        <CheckCircle2 size={24} />
                      </div>
                      <h3 className="font-display text-lg font-bold text-orbit-navy">
                        {t('contact.readyTitle', 'Message Ready to Send')}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                        {t(
                          'contact.readyDesc',
                          'Your email app should open with your message addressed to support@urjaorbit.in. If not, email us directly.'
                        )}
                      </p>
                      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                        <a
                          href="mailto:support@urjaorbit.in"
                          className="w-full sm:w-auto px-5 py-2.5 btn-primary-gradient text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5"
                        >
                          <Mail size={14} />
                          <span>support@urjaorbit.in</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleReset}
                          className="w-full sm:w-auto px-5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                        >
                          {t('contact.sendAnother', 'Write Another Message')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1">
                            {t('contact.nameLabel', 'Full Name')} *
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            required
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Your name"
                            className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                          />
                        </div>

                        <div>
                          <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 mb-1">
                            {t('contact.emailLabel', 'Email Address')} *
                          </label>
                          <input
                            id="contact-email"
                            name="email"
                            type="email"
                            required
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="contact-role" className="block text-xs font-bold text-slate-700 mb-1">
                            {t('contact.roleLabel', 'I am a')}
                          </label>
                          <select
                            id="contact-role"
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                          >
                            <option value="technician">{t('navigation.technicians', 'Technician')}</option>
                            <option value="epc_company">{t('navigation.epcCompanies', 'EPC Company')}</option>
                            <option value="general">{t('contact.roleGeneral', 'General Inquiry')}</option>
                          </select>
                        </div>

                        <div>
                          <label htmlFor="contact-subject" className="block text-xs font-bold text-slate-700 mb-1">
                            {t('contact.subjectLabel', 'Subject')}
                          </label>
                          <input
                            id="contact-subject"
                            name="subject"
                            type="text"
                            value={form.subject}
                            onChange={handleChange}
                            placeholder="How can we help?"
                            className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 mb-1">
                          {t('contact.messageLabel', 'Message')} *
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          rows={5}
                          required
                          value={form.message}
                          onChange={handleChange}
                          placeholder="Tell us more about your question or project..."
                          className="w-full text-xs sm:text-sm px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full sm:w-auto px-6 py-3 min-h-[46px] btn-primary-gradient text-white rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer focus-ring"
                      >
                        <Send size={15} />
                        <span>{t('contact.submitBtn', 'Send Message')}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
