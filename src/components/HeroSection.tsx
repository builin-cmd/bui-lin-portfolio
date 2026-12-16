import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  ChevronDown,
  Download,
  Facebook,
  Github,
  Linkedin,
  Mail,
  MapPin,
  RotateCcw,
  Server,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PERSONAL_PROFILE } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import { formatFileSize, optimizeImageFile } from '../utils/imageOptimizer';
import { TelegramIcon } from './TelegramIcon';

interface HeroSectionProps {
  onOpenCvModal: () => void;
  portraitUrl: string | null;
  onPortraitChange: (nextUrl: string | null) => void;
}

export function HeroSection({
  onOpenCvModal,
  portraitUrl,
  onPortraitChange,
}: HeroSectionProps) {
  const { language, t } = useLanguage();
  const { isLight } = useTheme();
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(t.hero.typingRoles[0] ?? '');
  const [isDeleting, setIsDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [portraitFeedback, setPortraitFeedback] = useState<string | null>(null);
  const [portraitError, setPortraitError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activePortraitSrc = portraitUrl || PERSONAL_PROFILE.portraitImage;

  useEffect(() => {
    setImgError(false);
  }, [activePortraitSrc]);

  useEffect(() => {
    setRoleIndex(0);
    setIsDeleting(false);
    setDisplayedText(t.hero.typingRoles[0] ?? '');
    setPortraitFeedback(null);
  }, [language, t.hero.typingRoles]);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const roles = t.hero.typingRoles;
    if (prefersReducedMotion) {
      setDisplayedText(roles[0] ?? '');
      return;
    }

    const currentRole = roles[roleIndex % roles.length] ?? '';

    const timeout = window.setTimeout(
      () => {
        if (!isDeleting) {
          if (displayedText.length < currentRole.length) {
            setDisplayedText(currentRole.slice(0, displayedText.length + 1));
          } else {
            window.setTimeout(() => setIsDeleting(true), 2200);
          }
        } else {
          if (displayedText.length > 0) {
            setDisplayedText(currentRole.slice(0, displayedText.length - 1));
          } else {
            setIsDeleting(false);
            setRoleIndex((prev) => (prev + 1) % roles.length);
          }
        }
      },
      isDeleting ? 34 : 62,
    );

    return () => window.clearTimeout(timeout);
  }, [displayedText, isDeleting, roleIndex, t.hero.typingRoles]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePortraitSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setPortraitError(null);
    setPortraitFeedback(null);
    setUploadingPortrait(true);

    try {
      const optimized = await optimizeImageFile(file, {
        maxDimension: 1200,
        quality: 0.88,
      });

      const response = await fetch('/api/assets/portrait', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl: optimized.dataUrl }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        portraitUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.portraitUrl) {
        throw new Error(data.error ?? t.hero.portraitUploadError);
      }

      onPortraitChange(data.portraitUrl);
      setPortraitFeedback(
        `${t.hero.portraitOptimizedPrefix} (${formatFileSize(optimized.originalBytes)} ${t.common.optimizeArrow} ${formatFileSize(optimized.optimizedBytes)})`,
      );
    } catch (error) {
      setPortraitError(
        error instanceof Error ? error.message : t.hero.portraitUploadError,
      );
    } finally {
      setUploadingPortrait(false);
    }
  };

  const handleResetPortrait = async () => {
    setPortraitError(null);
    setPortraitFeedback(null);
    try {
      const response = await fetch('/api/assets/portrait', { method: 'DELETE' });
      if (response.ok) {
        onPortraitChange(null);
      }
    } catch {
      setPortraitError(t.hero.portraitResetError);
    }
  };

  const socialLinks = [
    {
      label: t.hero.github,
      ariaLabel: t.hero.githubAria,
      href: PERSONAL_PROFILE.githubUrl,
      icon: Github,
    },
    {
      label: t.hero.linkedin,
      ariaLabel: t.hero.linkedinAria,
      href: PERSONAL_PROFILE.linkedinUrl,
      icon: Linkedin,
    },
    {
      label: t.hero.facebook,
      ariaLabel: t.hero.facebookAria,
      href: PERSONAL_PROFILE.facebookUrl,
      icon: Facebook,
    },
    {
      label: t.hero.telegram,
      ariaLabel: t.hero.telegramAria,
      href: PERSONAL_PROFILE.telegramUrl,
      icon: TelegramIcon,
    },
  ];

  return (
    <section
      id="home"
      className={`relative overflow-hidden border-b bg-gradient-to-b pt-24 pb-16 sm:pt-28 lg:pt-36 lg:pb-24 ${
        isLight
          ? 'border-slate-200/90 from-white/50 via-transparent to-[#EFF6FF]/60'
          : 'border-white/10 from-[#050816]/30 via-transparent to-[#050816]/50'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-infra-grid"
      />
      <div
        aria-hidden="true"
        className="hero-ambient-drift pointer-events-none absolute inset-0 bg-hero-glow"
      />

      <svg
        aria-hidden="true"
        className={`hero-ambient-drift pointer-events-none absolute inset-0 h-full w-full ${
          isLight ? 'opacity-[0.18]' : 'opacity-[0.14]'
        }`}
        viewBox="0 0 1440 860"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-40 540 C 260 440, 480 620, 780 420 C 1020 260, 1240 320, 1500 180"
          stroke="#2563EB"
          strokeWidth="1.2"
        />
        <path
          d="M-40 620 C 310 520, 560 680, 860 490 C 1100 340, 1280 390, 1500 280"
          stroke={isLight ? '#0284C7' : '#22D3EE'}
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
      </svg>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`h-px w-8 ${
                  isLight ? 'bg-[#0284C7]/70' : 'bg-[#22D3EE]/70'
                }`}
              />
              <p
                className={`font-mono text-xs font-medium tracking-[0.2em] ${
                  isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                }`}
              >
                {t.hero.intro}
              </p>
            </div>

            <h1
              className={`font-display hero-name-glow mt-4 text-[clamp(2.9rem,5.4vw,4.75rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {PERSONAL_PROFILE.fullName}
            </h1>

            <div
              className={`mt-4 flex min-h-[28px] items-center font-mono text-sm sm:text-base ${
                isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
              }`}
            >
              <span aria-live="polite">{displayedText}</span>
              <span
                aria-hidden="true"
                className={`ml-0.5 inline-block h-4 w-[2px] ${
                  isLight ? 'bg-[#0284C7]' : 'bg-[#22D3EE]'
                }`}
              />
            </div>

            <p
              className={`font-display mt-6 max-w-2xl text-xl font-semibold leading-snug tracking-tight sm:text-2xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.hero.headline}
            </p>

            <p
              className={`mt-4 max-w-[62ch] text-[15px] leading-[1.7] sm:text-base ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {t.hero.summary}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => scrollToSection('projects')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-[#F8FAFC] whitespace-nowrap shrink-0 shadow-[0_10px_28px_-8px_rgba(37,99,235,0.65)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1D4ED8] sm:w-auto"
              >
                <span>{t.hero.exploreProjects}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenCvModal}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold backdrop-blur-md whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 sm:w-auto ${
                  isLight
                    ? 'border-slate-300 bg-white/90 text-[#0F172A] shadow-xs hover:border-[#2563EB] hover:bg-blue-50/70'
                    : 'border-blue-400/20 bg-[#101A2E]/75 text-[#F8FAFC] hover:border-[#22D3EE]/50 hover:bg-[#13203A]/85'
                }`}
              >
                <Download
                  className={`h-4 w-4 ${isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'}`}
                  aria-hidden="true"
                />
                <span>{t.hero.downloadCv}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 sm:w-auto ${
                  isLight
                    ? 'text-[#334155] hover:border-slate-300 hover:bg-white/70 hover:text-[#0F172A]'
                    : 'text-[#94A3B8] hover:border-white/10 hover:text-[#F8FAFC]'
                }`}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{t.hero.contactMe}</span>
              </button>
            </div>

            <div
              className={`mt-8 flex flex-wrap items-center gap-2.5 border-t pt-6 text-sm ${
                isLight
                  ? 'border-slate-200/90 text-[#475569]'
                  : 'border-white/10 text-[#94A3B8]'
              }`}
            >
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.ariaLabel}
                    title={social.href}
                    className={`inline-flex min-h-[36px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${
                      isLight
                        ? 'border-slate-200 bg-white/90 text-[#0F172A] shadow-xs hover:border-[#2563EB] hover:bg-blue-50/70 hover:text-[#2563EB] focus-visible:ring-[#2563EB]'
                        : 'border-white/12 bg-[#101A2E]/65 text-[#F8FAFC] hover:border-[#22D3EE]/55 hover:bg-[#13203A]/85 hover:text-[#22D3EE] focus-visible:ring-[#22D3EE]'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{social.label}</span>
                  </a>
                );
              })}

              <span
                className={`inline-flex min-h-[36px] items-center gap-1.5 px-2 text-xs ${
                  isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                }`}
              >
                <MapPin
                  className={`h-3.5 w-3.5 ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                  aria-hidden="true"
                />
                <span>{t.hero.location}</span>
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className={`hero-glow-breathe pointer-events-none absolute -inset-6 rounded-3xl ${
                isLight
                  ? 'bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.16)_0%,rgba(14,165,233,0.08)_40%,transparent_70%)]'
                  : 'bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.28)_0%,rgba(34,211,238,0.12)_38%,transparent_70%)]'
              }`}
            />
            <div className="hero-float-card h-full">
              <div
                className={`relative h-full rounded-2xl border p-2 transition-[border-color,box-shadow,transform] duration-500 ease-out hover:-translate-y-1 ${
                  isLight
                    ? 'border-slate-200/90 bg-white/95 shadow-[0_26px_60px_-24px_rgba(37,99,235,0.24)] hover:border-[#2563EB]/50 hover:shadow-[0_32px_70px_-20px_rgba(37,99,235,0.32)]'
                    : 'border-blue-400/20 bg-[#101A2E]/80 shadow-[0_28px_64px_-24px_rgba(37,99,235,0.45)] hover:border-[#22D3EE]/45 hover:shadow-[0_34px_72px_-20px_rgba(37,99,235,0.58),0_0_26px_-10px_rgba(34,211,238,0.28)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -left-px -top-px h-4 w-4 rounded-tl-2xl border-l-2 border-t-2 ${
                    isLight ? 'border-[#2563EB]/65' : 'border-[#22D3EE]/70'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-px -top-px h-4 w-4 rounded-tr-2xl border-r-2 border-t-2 ${
                    isLight ? 'border-[#2563EB]/65' : 'border-[#22D3EE]/70'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-px -left-px h-4 w-4 rounded-bl-2xl border-b-2 border-l-2 ${
                    isLight ? 'border-[#2563EB]/65' : 'border-[#22D3EE]/70'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-px -right-px h-4 w-4 rounded-br-2xl border-b-2 border-r-2 ${
                    isLight ? 'border-[#2563EB]/65' : 'border-[#22D3EE]/70'
                  }`}
                />

                <div
                  className={`relative h-full min-h-[340px] overflow-hidden rounded-xl border ${
                    isLight
                      ? 'border-slate-200 bg-slate-900'
                      : 'border-white/10 bg-[#080D1A]'
                  }`}
                >
                  {!imgError ? (
                    <img
                      src={activePortraitSrc}
                      alt={
                        portraitUrl
                          ? t.hero.portraitPersonalAlt
                          : t.hero.portraitPlaceholderAlt
                      }
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover object-top lg:min-h-[470px]"
                    />
                  ) : (
                    <div className="flex h-full min-h-[340px] flex-col items-center justify-center bg-gradient-to-br from-[#101A2E] to-[#080D1A] p-8 text-center">
                      <Server className="h-12 w-12 text-[#22D3EE]" aria-hidden="true" />
                      <p className="font-display mt-4 text-lg font-semibold text-[#F8FAFC]">
                        {PERSONAL_PROFILE.fullName}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        {t.hero.portraitPlaceholderLabel} — {t.hero.major}
                      </p>
                    </div>
                  )}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D1A] via-[#080D1A]/25 to-transparent"
                  />

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    aria-label={t.hero.uploadPortraitAria}
                    onChange={handlePortraitSelect}
                    className="sr-only"
                  />

                  <div className="absolute right-3 top-3 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={uploadingPortrait}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 bg-[#080D1A]/85 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] backdrop-blur-md transition-colors duration-200 hover:border-[#22D3EE] disabled:opacity-60"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                      <span>
                        {uploadingPortrait
                          ? t.hero.optimizing
                          : portraitUrl
                            ? t.hero.changePortrait
                            : t.hero.uploadPortrait}
                      </span>
                    </button>

                    {portraitUrl && (
                      <button
                        type="button"
                        onClick={handleResetPortrait}
                        aria-label={t.hero.resetPortraitAria}
                        title={t.hero.resetPortraitTitle}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-[#080D1A]/85 text-[#94A3B8] backdrop-blur-md transition-colors duration-200 hover:border-red-400/50 hover:text-red-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#080D1A]/80 p-5 backdrop-blur-md">
                    <p className="font-mono text-xs text-[#22D3EE]">
                      {portraitUrl
                        ? t.hero.portraitPersonalLabel
                        : t.hero.portraitPlaceholderLabel}{' '}
                      · {t.hero.level}
                    </p>
                    <p className="font-display mt-1 text-base font-semibold text-[#F8FAFC]">
                      {t.hero.educationShort}
                    </p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">{t.hero.major}</p>
                    {portraitFeedback && (
                      <p className="mt-2 font-mono text-[11px] text-[#22D3EE]">
                        {portraitFeedback}
                      </p>
                    )}
                    {portraitError && (
                      <p className="mt-2 text-xs text-red-400">{portraitError}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className={`mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border backdrop-blur-md sm:grid-cols-2 lg:grid-cols-4 ${
            isLight
              ? 'border-slate-200 bg-slate-200 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.12)]'
              : 'border-blue-400/15 bg-blue-400/15'
          }`}
        >
          {t.hero.identityStrip.map((item) => (
            <div
              key={item.index}
              className={
                isLight ? 'bg-white/95 px-6 py-5' : 'bg-[#101A2E]/78 px-6 py-5'
              }
            >
              <div className="flex items-center justify-between">
                <p
                  className={`text-xs ${
                    isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                  }`}
                >
                  {item.label}
                </p>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isLight ? 'text-[#64748B]' : 'text-[#94A3B8]/60'
                  }`}
                >
                  {item.index}
                </span>
              </div>
              <p
                className={`mt-1.5 text-sm font-semibold ${
                  item.highlight
                    ? isLight
                      ? 'font-mono text-[#0284C7]'
                      : 'font-mono text-[#22D3EE]'
                    : isLight
                      ? 'text-[#0F172A]'
                      : 'text-[#F8FAFC]'
                }`}
              >
                {item.value}
              </p>
            </div>
          ))}
        </motion.div>

        <div className="mt-10 hidden justify-center lg:flex">
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            aria-label={t.hero.scrollToAboutAria}
            className={`inline-flex items-center gap-2 text-xs font-medium transition-colors ${
              isLight
                ? 'text-[#475569] hover:text-[#2563EB]'
                : 'text-[#94A3B8] hover:text-[#22D3EE]'
            }`}
          >
            <span>{t.hero.scrollToExplore}</span>
            <ChevronDown className="hero-scroll-cue h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
