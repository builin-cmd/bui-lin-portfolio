import { useLanguage } from '../i18n/LanguageContext';
import type { LanguageCode } from '../i18n/types';
import { useTheme } from '../theme/ThemeContext';

const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  flag: string;
  shortLabel: string;
  fullName: string;
}> = [
  { code: 'en', flag: '🇬🇧', shortLabel: 'EN', fullName: 'English' },
  { code: 'km', flag: '🇰🇭', shortLabel: 'KH', fullName: 'Khmer' },
];

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const { isLight } = useTheme();

  return (
    <div
      role="group"
      aria-label={t.nav.languageSwitcherAria}
      className={`inline-flex items-center rounded-lg border p-0.5 shrink-0 transition-colors ${
        isLight
          ? 'border-slate-200 bg-slate-100/95 shadow-xs'
          : 'border-white/15 bg-[#101A2E]/95'
      }`}
    >
      {LANGUAGE_OPTIONS.map((option) => {
        const isActive = language === option.code;
        return (
          <button
            key={option.code}
            type="button"
            onClick={() => setLanguage(option.code)}
            aria-pressed={isActive}
            aria-label={`${option.fullName} (${option.shortLabel})`}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
              isActive
                ? 'bg-[#2563EB] text-[#F8FAFC] shadow-[0_2px_10px_-2px_rgba(37,99,235,0.55)]'
                : isLight
                  ? 'text-[#475569] hover:bg-white/80 hover:text-[#0F172A]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <span aria-hidden="true" className="text-[13px] leading-none">
              {option.flag}
            </span>
            <span>{option.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
