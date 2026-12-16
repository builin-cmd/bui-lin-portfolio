import { useEffect, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { NAV_ITEMS, PERSONAL_PROFILE } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import type { NavSectionId } from '../i18n/types';
import { useTheme } from '../theme/ThemeContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavbarProps {
  activeSection: string;
  onOpenCvModal: () => void;
}

export function Navbar({ activeSection, onOpenCvModal }: NavbarProps) {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-200 ${
        scrolled || mobileMenuOpen
          ? isLight
            ? 'border-b border-slate-200/90 bg-white/90 shadow-[0_8px_28px_-10px_rgba(15,23,42,0.12)] backdrop-blur-md'
            : 'border-b border-white/10 bg-[#080D1A]/90 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 xl:gap-5">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          aria-label={t.nav.homeAria}
          className={`font-display group inline-flex items-center gap-2.5 text-lg font-bold tracking-tight whitespace-nowrap shrink-0 transition-colors ${
            isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
          }`}
        >
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border font-mono text-sm font-semibold transition-colors duration-150 ${
              isLight
                ? 'border-[#0284C7]/40 bg-blue-50 text-[#0284C7] group-hover:border-[#2563EB]'
                : 'border-[#22D3EE]/40 bg-[#101A2E] text-[#22D3EE] group-hover:border-[#22D3EE]'
            }`}
          >
            {PERSONAL_PROFILE.brandInitials}
          </span>
          <span className="hidden sm:inline">{PERSONAL_PROFILE.fullName}</span>
        </a>

        <nav
          aria-label={t.nav.primaryNavAria}
          className="hidden lg:flex items-center gap-3 xl:gap-4"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            const label = t.nav.items[item.id as NavSectionId];
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative py-1.5 text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? isLight
                      ? 'text-[#0F172A]'
                      : 'text-[#F8FAFC]'
                    : isLight
                      ? 'text-[#475569] hover:text-[#0F172A]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r ${
                      isLight
                        ? 'from-[#2563EB] to-[#0284C7]'
                        : 'from-[#2563EB] to-[#22D3EE]'
                    }`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeSwitcher />
          <LanguageSwitcher />

          <button
            type="button"
            onClick={onOpenCvModal}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] whitespace-nowrap shrink-0 shadow-[0_4px_16px_-4px_rgba(37,99,235,0.6)] transition-all duration-150 hover:bg-[#1D4ED8]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.downloadCv}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? t.nav.closeMenuAria : t.nav.openMenuAria}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border lg:hidden transition-colors ${
              isLight
                ? 'border-slate-200 bg-white text-[#0F172A] hover:border-slate-300'
                : 'border-white/10 bg-[#101A2E] text-[#F8FAFC] hover:border-white/25'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className={`h-[2px] origin-left bg-gradient-to-r ${
          isLight
            ? 'from-[#2563EB] via-[#0284C7] to-[#2563EB]'
            : 'from-[#2563EB] via-[#22D3EE] to-[#2563EB]'
        }`}
      />

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`border-t px-4 pb-6 pt-3 backdrop-blur-lg lg:hidden ${
              isLight
                ? 'border-slate-200 bg-white/95'
                : 'border-white/10 bg-[#080D1A]/98'
            }`}
          >
            <nav aria-label={t.nav.mobileNavAria} className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                const label = t.nav.items[item.id as NavSectionId];
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? isLight
                          ? 'bg-blue-50 text-[#2563EB]'
                          : 'bg-[#101A2E] text-[#22D3EE]'
                        : isLight
                          ? 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                          : 'text-[#94A3B8] hover:bg-[#101A2E]/60 hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span>{label}</span>
                    {isActive && (
                      <span
                        className={`font-mono text-xs ${
                          isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                        }`}
                      >
                        {t.common.current}
                      </span>
                    )}
                  </a>
                );
              })}
            </nav>

            <div
              className={`mt-4 flex items-center justify-between gap-3 border-t pt-4 ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <ThemeSwitcher showLabelsAlways />
              <span
                className={`text-xs font-medium ${
                  isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                }`}
              >
                {t.nav.theme.switcherAria}
              </span>
            </div>

            <div
              className={`mt-4 border-t pt-4 sm:hidden ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCvModal();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1D4ED8]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t.nav.downloadMyCv}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
