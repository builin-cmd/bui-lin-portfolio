import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type { ThemeMode } from '../theme/themeLogic';

interface ThemeSwitcherProps {
  showLabelsAlways?: boolean;
}

export function ThemeSwitcher({ showLabelsAlways = false }: ThemeSwitcherProps) {
  const { theme, isLight, setTheme } = useTheme();
  const { t } = useLanguage();

  const options: Array<{
    mode: ThemeMode;
    label: string;
    tooltip: string;
    Icon: typeof Moon;
  }> = [
    {
      mode: 'night',
      label: t.nav.theme.nightLabel,
      tooltip: t.nav.theme.nightTooltip,
      Icon: Moon,
    },
    {
      mode: 'light',
      label: t.nav.theme.lightLabel,
      tooltip: t.nav.theme.lightTooltip,
      Icon: Sun,
    },
  ];

  const labelVisibilityClass = showLabelsAlways
    ? 'inline'
    : 'hidden sm:inline lg:hidden xl:inline';

  return (
    <div
      role="group"
      aria-label={t.nav.theme.switcherAria}
      className={`inline-flex items-center rounded-lg border p-0.5 shrink-0 transition-colors ${
        isLight
          ? 'border-slate-300/90 bg-white/95 shadow-xs'
          : 'border-white/15 bg-[#101A2E]/95'
      }`}
    >
      {options.map(({ mode, label, tooltip, Icon }) => {
        const isActive = theme === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => setTheme(mode)}
            aria-pressed={isActive}
            aria-label={tooltip}
            title={tooltip}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
              isActive
                ? 'bg-[#2563EB] text-[#F8FAFC] shadow-[0_2px_10px_-2px_rgba(37,99,235,0.55)]'
                : isLight
                  ? 'text-slate-600 hover:text-slate-900'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className={labelVisibilityClass}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
