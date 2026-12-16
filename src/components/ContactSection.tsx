import { type FormEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Edit3,
  Facebook,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { PERSONAL_PROFILE } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type { ContactFormInput } from '../types/portfolio';
import { sanitizeUrl, validateContactForm } from '../utils/portfolioLogic';
import { TelegramIcon } from './TelegramIcon';

interface ContactSectionProps {
  emailValue: string;
  onUpdateEmailPlaceholder: (nextEmail: string) => void;
}

export function ContactSection({
  emailValue,
  onUpdateEmailPlaceholder,
}: ContactSectionProps) {
  const { language, t } = useLanguage();
  const { isLight } = useTheme();
  const [formState, setFormState] = useState<ContactFormInput>({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormInput, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [serverResponse, setServerResponse] = useState<{
    ok: boolean;
    message: string;
    inquiryId?: string;
  } | null>(null);

  const [editingPlaceholders, setEditingPlaceholders] = useState(false);
  const [draftEmail, setDraftEmail] = useState(emailValue);

  useEffect(() => {
    setFieldErrors({});
    setServerResponse(null);
  }, [language]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setServerResponse(null);

    const validation = validateContactForm(formState, language);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        inquiryId?: string;
        fieldErrors?: Partial<Record<keyof ContactFormInput, string>>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(
            language === 'en'
              ? data.fieldErrors
              : validateContactForm(formState, language).errors,
          );
        }
        setServerResponse({
          ok: false,
          message:
            language === 'en' && data.error
              ? data.error
              : t.contact.form.errorFallback,
        });
      } else {
        setServerResponse({
          ok: true,
          message:
            language === 'en' && data.message
              ? data.message
              : t.contact.form.successMessage,
          inquiryId: data.inquiryId,
        });
        setFormState({
          fullName: '',
          email: '',
          subject: '',
          message: '',
        });
      }
    } catch {
      setServerResponse({
        ok: false,
        message: t.contact.form.networkError,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSavePlaceholders = (event: FormEvent) => {
    event.preventDefault();
    onUpdateEmailPlaceholder(
      draftEmail.trim() || PERSONAL_PROFILE.emailPlaceholder,
    );
    setEditingPlaceholders(false);
  };

  const hasCustomEmail =
    !emailValue.includes('Editable Placeholder') && emailValue.includes('@');
  const displayEmailPlaceholder = emailValue.includes('Editable Placeholder')
    ? t.contact.placeholderEmailDisplay
    : emailValue;

  const socialChannels = [
    {
      name: t.contact.linkedinLabel,
      handle: 'in/bui-lin-snac',
      href: PERSONAL_PROFILE.linkedinUrl,
      ariaLabel: t.contact.linkedinAria,
      icon: Linkedin,
    },
    {
      name: t.contact.facebookLabel,
      handle: 'harsh.bui.2025',
      href: PERSONAL_PROFILE.facebookUrl,
      ariaLabel: t.contact.facebookAria,
      icon: Facebook,
    },
    {
      name: t.contact.telegramLabel,
      handle: '@linbuiSNAC',
      href: PERSONAL_PROFILE.telegramUrl,
      ariaLabel: t.contact.telegramAria,
      icon: TelegramIcon,
    },
    {
      name: t.contact.githubLabel,
      handle: 'github.com/builin-cmd',
      href: PERSONAL_PROFILE.githubUrl,
      ariaLabel: t.contact.githubAria,
      icon: Github,
    },
  ];

  return (
    <section
      id="contact"
      className={`relative overflow-hidden border-b py-20 sm:py-24 lg:py-28 ${
        isLight
          ? 'border-slate-200/90 bg-[#F8FAFC]/80'
          : 'border-white/10 bg-[#050816]/52'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-contact-glow"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`h-px w-8 ${
                isLight ? 'bg-[#0284C7]/70' : 'bg-[#22D3EE]/70'
              }`}
            />
            <p
              className={`font-mono text-xs font-medium tracking-[0.18em] ${
                isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
              }`}
            >
              {t.contact.kicker}
            </p>
          </div>
          <h2
            className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
              isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
            }`}
          >
            {t.contact.title}
          </h2>
          <p
            className={`mt-3 text-base leading-relaxed ${
              isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
            }`}
          >
            {t.contact.subtitle}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <div
                className={`flex items-center justify-between gap-4 border-b pb-4 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                <h3
                  className={`font-display text-lg font-semibold ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.contact.infoTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setDraftEmail(emailValue);
                    setEditingPlaceholders((prev) => !prev);
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {editingPlaceholders
                      ? t.contact.cancelEdit
                      : t.contact.editPlaceholders}
                  </span>
                </button>
              </div>

              {editingPlaceholders ? (
                <form onSubmit={handleSavePlaceholders} className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="placeholder-email"
                      className={`block text-xs font-medium ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {t.contact.emailAddressLabel}
                    </label>
                    <input
                      id="placeholder-email"
                      type="text"
                      value={draftEmail}
                      onChange={(e) => setDraftEmail(e.target.value)}
                      className={`mt-1 w-full rounded-lg border px-3 py-2 text-xs ${
                        isLight
                          ? 'border-slate-300 bg-slate-50 text-[#0F172A]'
                          : 'border-white/15 bg-[#080D1A] text-[#F8FAFC]'
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:bg-[#1D4ED8]"
                  >
                    {t.contact.saveInfo}
                  </button>
                </form>
              ) : (
                <dl
                  className={`mt-4 divide-y text-sm ${
                    isLight ? 'divide-slate-200' : 'divide-white/10'
                  }`}
                >
                  <div className="flex items-start gap-3 py-3.5">
                    <MapPin
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <dt
                        className={`text-xs ${
                          isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {t.contact.locationLabel}
                      </dt>
                      <dd
                        className={`mt-0.5 font-medium ${
                          isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                        }`}
                      >
                        {t.contact.locationValue}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 py-3.5">
                    <Github
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt
                        className={`text-xs ${
                          isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {t.contact.githubLabel}
                      </dt>
                      <dd className="mt-0.5 truncate">
                        <a
                          href={PERSONAL_PROFILE.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t.contact.githubAria}
                          title={PERSONAL_PROFILE.githubUrl}
                          className={`font-medium transition-colors ${
                            isLight
                              ? 'text-[#0F172A] hover:text-[#2563EB]'
                              : 'text-[#F8FAFC] hover:text-[#22D3EE]'
                          }`}
                        >
                          {PERSONAL_PROFILE.githubUrl}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 py-3.5">
                    <Mail
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt
                        className={`text-xs ${
                          isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {t.contact.emailLabel}
                      </dt>
                      <dd className="mt-0.5 break-all">
                        {hasCustomEmail ? (
                          <a
                            href={sanitizeUrl(`mailto:${emailValue}`)}
                            className={`font-medium ${
                              isLight
                                ? 'text-[#0F172A] hover:text-[#2563EB]'
                                : 'text-[#F8FAFC] hover:text-[#22D3EE]'
                            }`}
                          >
                            {emailValue}
                          </a>
                        ) : (
                          <span
                            className={
                              isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                            }
                          >
                            {displayEmailPlaceholder}
                          </span>
                        )}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 py-3.5">
                    <Linkedin
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <dt
                        className={`text-xs ${
                          isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {t.contact.linkedinLabel}
                      </dt>
                      <dd className="mt-0.5 break-all">
                        <a
                          href={PERSONAL_PROFILE.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t.contact.linkedinAria}
                          title={PERSONAL_PROFILE.linkedinUrl}
                          className={`font-medium transition-colors ${
                            isLight
                              ? 'text-[#0F172A] hover:text-[#2563EB]'
                              : 'text-[#F8FAFC] hover:text-[#22D3EE]'
                          }`}
                        >
                          {PERSONAL_PROFILE.linkedinUrl}
                        </a>
                      </dd>
                    </div>
                  </div>
                </dl>
              )}
            </div>

            <div className="surface-card rounded-2xl p-6 sm:p-7">
              <h3
                className={`font-display text-sm font-semibold tracking-wide ${
                  isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                }`}
              >
                {t.contact.socialProfilesTitle}
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {socialChannels.map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <a
                      key={channel.name}
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={channel.ariaLabel}
                      title={channel.href}
                      className={`group flex min-w-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${
                        isLight
                          ? 'border-slate-200 bg-slate-50/90 hover:border-[#2563EB]/60 hover:bg-blue-50/60 focus-visible:ring-[#2563EB]'
                          : 'border-white/10 bg-[#080D1A]/75 hover:border-[#22D3EE]/50 hover:bg-[#101A2E]/90 focus-visible:ring-[#22D3EE]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                            isLight
                              ? 'border-blue-200 bg-white text-[#2563EB] group-hover:border-[#2563EB]/60'
                              : 'border-blue-400/20 bg-[#101A2E] text-[#22D3EE] group-hover:border-[#22D3EE]/50'
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-semibold ${
                              isLight
                                ? 'text-[#0F172A] group-hover:text-[#2563EB]'
                                : 'text-[#F8FAFC] group-hover:text-[#22D3EE]'
                            }`}
                          >
                            {channel.name}
                          </p>
                          <p
                            className={`truncate font-mono text-[11px] ${
                              isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {channel.handle}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight
                        className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                          isLight
                            ? 'text-[#64748B] group-hover:text-[#2563EB]'
                            : 'text-[#94A3B8] group-hover:text-[#22D3EE]'
                        }`}
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="surface-card rounded-2xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className={`block text-xs font-medium ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.contact.form.fullNameLabel}
                  </label>
                  <input
                    id="contact-fullName"
                    name="fullName"
                    type="text"
                    value={formState.fullName}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    placeholder={t.contact.form.fullNamePlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                      isLight
                        ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                        : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p
                      className={`mt-1.5 text-xs ${
                        isLight ? 'text-red-600' : 'text-red-400'
                      }`}
                    >
                      {fieldErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className={`block text-xs font-medium ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.contact.form.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder={t.contact.form.emailPlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                      isLight
                        ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                        : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p
                      className={`mt-1.5 text-xs ${
                        isLight ? 'text-red-600' : 'text-red-400'
                      }`}
                    >
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className={`block text-xs font-medium ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.contact.form.subjectLabel}
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={formState.subject}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder={t.contact.form.subjectPlaceholder}
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                    isLight
                      ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                      : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                  }`}
                />
                {fieldErrors.subject && (
                  <p
                    className={`mt-1.5 text-xs ${
                      isLight ? 'text-red-600' : 'text-red-400'
                    }`}
                  >
                    {fieldErrors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className={`block text-xs font-medium ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.contact.form.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={formState.message}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder={t.contact.form.messagePlaceholder}
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                    isLight
                      ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                      : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                  }`}
                />
                {fieldErrors.message && (
                  <p
                    className={`mt-1.5 text-xs ${
                      isLight ? 'text-red-600' : 'text-red-400'
                    }`}
                  >
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {serverResponse && (
                <div
                  role="status"
                  className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-xs leading-relaxed ${
                    serverResponse.ok
                      ? isLight
                        ? 'border-[#0284C7]/40 bg-sky-50 text-[#0F172A]'
                        : 'border-[#22D3EE]/40 bg-[#080D1A] text-[#F8FAFC]'
                      : isLight
                        ? 'border-red-300 bg-red-50 text-red-800'
                        : 'border-red-400/40 bg-[#080D1A] text-red-200'
                  }`}
                >
                  {serverResponse.ok ? (
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isLight ? 'text-red-600' : 'text-red-400'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p>{serverResponse.message}</p>
                    {serverResponse.inquiryId && (
                      <p
                        className={`mt-1 font-mono text-[11px] ${
                          isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {t.contact.form.referenceIdLabel} {serverResponse.inquiryId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <p
                  className={`text-xs ${
                    isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                  }`}
                >
                  {t.contact.form.helperNote}
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-[#F8FAFC] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? t.contact.form.sending
                      : t.contact.form.sendMessage}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
