import { Facebook, Github, Linkedin } from 'lucide-react';
import { NAV_ITEMS, PERSONAL_PROFILE } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import type { NavSectionId } from '../i18n/types';
import { useTheme } from '../theme/ThemeContext';
import { TelegramIcon } from './TelegramIcon';

export function Footer() {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    {
      label: t.footer.githubLabel,
      ariaLabel: t.footer.githubAria,
      href: PERSONAL_PROFILE.githubUrl,
      icon: Github,
    },
    {
      label: t.footer.linkedinLabel,
      ariaLabel: t.footer.linkedinAria,
      href: PERSONAL_PROFILE.linkedinUrl,
      icon: Linkedin,
    },
    {
      label: t.footer.facebookLabel,
      ariaLabel: t.footer.facebookAria,
      href: PERSONAL_PROFILE.facebookUrl,
      icon: Facebook,
    },
    {
      label: t.footer.telegramLabel,
      ariaLabel: t.footer.telegramAria,
      href: PERSONAL_PROFILE.telegramUrl,
      icon: TelegramIcon,
    },
  ];

  return (
    <footer
      className={`relative z-10 bg-gradient-to-b py-12 backdrop-blur-sm ${
        isLight
          ? 'from-slate-100/90 via-slate-100 to-slate-200/80'
          : 'from-[#080D1A]/65 via-[#050816]/86 to-[#050816]/95'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex flex-col justify-between gap-6 border-b pb-8 lg:flex-row lg:items-center ${
            isLight ? 'border-slate-300/80' : 'border-white/10'
          }`}
        >
          <div className="shrink-0">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
                  isLight
                    ? 'border-[#0284C7]/40 bg-white text-[#0284C7]'
                    : 'border-[#22D3EE]/40 bg-[#101A2E] text-[#22D3EE]'
                }`}
              >
                {PERSONAL_PROFILE.brandInitials}
              </span>
              <span
                className={`font-display text-lg font-bold ${
                  isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                }`}
              >
                {PERSONAL_PROFILE.fullName}
              </span>
            </div>
            <p
              className={`mt-2 text-sm ${
                isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
              }`}
            >
              {t.footer.motto}
            </p>
          </div>

          <nav aria-label={t.nav.footerNavAria} className="flex flex-wrap gap-x-4 gap-y-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`whitespace-nowrap text-[13px] transition-colors ${
                  isLight
                    ? 'text-[#475569] hover:text-[#0F172A]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {t.nav.items[item.id as NavSectionId]}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 ${
                    isLight
                      ? 'border-slate-300 bg-white text-[#334155] hover:border-[#2563EB] hover:text-[#0F172A] focus-visible:ring-[#2563EB]'
                      : 'border-white/12 bg-[#101A2E]/80 text-[#94A3B8] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC] focus-visible:ring-[#22D3EE]'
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
          </div>
        </div>

        <div
          className={`mt-6 flex flex-col justify-between gap-2 text-xs sm:flex-row sm:items-center ${
            isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
          }`}
        >
          <p>
            &copy; {currentYear} {PERSONAL_PROFILE.fullName}. {t.footer.rightsReserved}
          </p>
          <p>{t.footer.educationShort}</p>
        </div>
      </div>
    </footer>
  );
}
