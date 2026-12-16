import { BookOpen, Compass, Cpu, Terminal, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { Fragment } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

const HIGHLIGHT_TERMS = [
  'System Network Administration & Cybersecurity (SNAC)',
  'Passerelles Numériques Cambodia (PNC)',
  'Windows Server administration',
  'Windows Server',
  'Linux command-line operations',
  'Linux',
  'IPv4 subnetting',
  'IPv4 Subnetting',
  'VLAN switching',
  'VLAN',
  'cybersecurity hygiene',
  'Cybersecurity',
  'System Engineer',
];

const HIGHLIGHT_REGEX = new RegExp(
  `(${HIGHLIGHT_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'g',
);

const PILLAR_ICONS = [BookOpen, Cpu, Users] as const;

function renderScannableText(text: string, isLight: boolean) {
  const segments = text.split(HIGHLIGHT_REGEX);
  return segments.map((segment, index) => {
    if (HIGHLIGHT_TERMS.includes(segment)) {
      return (
        <span
          key={index}
          className={
            isLight ? 'font-semibold text-[#0F172A]' : 'font-medium text-[#E2E8F0]'
          }
        >
          {segment}
        </span>
      );
    }
    return <Fragment key={index}>{segment}</Fragment>;
  });
}

export function AboutSection() {
  const { t } = useLanguage();
  const { isLight } = useTheme();

  return (
    <section
      id="about"
      className={`relative border-b py-20 sm:py-24 lg:py-28 ${
        isLight
          ? 'border-slate-200/90 bg-[#F1F5F9]/75'
          : 'border-white/10 bg-[#080D1A]/52'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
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
              {t.about.kicker}
            </p>
          </div>
          <h2
            className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
              isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
            }`}
          >
            {t.about.title}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Narrative + Career Mission + Professional Interests */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between gap-7 lg:col-span-7"
          >
            <div className="space-y-4">
              {t.about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={`max-w-[65ch] text-[15px] leading-[1.78] sm:text-base ${
                    isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
                  }`}
                >
                  {renderScannableText(paragraph, isLight)}
                </p>
              ))}
            </div>

            {/* Distinct Career Mission Callout */}
            <div className="surface-card relative overflow-hidden rounded-xl py-5 pl-6 pr-5 sm:py-6 sm:pl-7 sm:pr-6">
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b ${
                  isLight
                    ? 'from-[#0284C7] via-[#0284C7] to-[#2563EB]'
                    : 'from-[#22D3EE] via-[#22D3EE] to-[#2563EB]'
                }`}
              />
              <div className="flex items-center gap-2">
                <Compass
                  className={`h-4 w-4 ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                  aria-hidden="true"
                />
                <p
                  className={`font-mono text-xs font-semibold tracking-[0.12em] ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                >
                  {t.about.careerMissionLabel}
                </p>
              </div>
              <p
                className={`mt-2.5 max-w-[62ch] text-sm font-medium leading-relaxed sm:text-[15px] ${
                  isLight ? 'text-[#0F172A]' : 'text-[#E2E8F0]'
                }`}
              >
                {t.about.careerMission}
              </p>
            </div>

            {/* Professional Interests Compact Tags */}
            <div
              className={`border-t pt-5 ${
                isLight ? 'border-slate-200/90' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-2">
                <Terminal
                  className={`h-3.5 w-3.5 ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                  aria-hidden="true"
                />
                <p
                  className={`font-mono text-xs font-semibold tracking-[0.1em] ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.about.interestsLabel}
                </p>
              </div>
              <ul
                aria-label={t.about.interestsLabel}
                className="mt-3.5 flex flex-wrap gap-2"
              >
                {t.about.interests.map((interest) => (
                  <li
                    key={interest}
                    tabIndex={0}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                      isLight
                        ? 'border-blue-200 bg-white text-[#1E293B] shadow-xs hover:border-[#2563EB] hover:bg-blue-50 hover:text-[#1D4ED8] focus-visible:border-[#2563EB] focus-visible:bg-blue-50 focus-visible:ring-[#2563EB]'
                        : 'border-[#2563EB]/35 bg-[#0E182C]/85 text-[#E2E8F0] hover:border-[#22D3EE]/60 hover:bg-[#2563EB]/20 hover:text-[#F8FAFC] focus-visible:border-[#22D3EE] focus-visible:bg-[#2563EB]/25 focus-visible:ring-[#22D3EE]'
                    }`}
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Right Core Pillar Cards (01-03) */}
          <div className="grid grid-cols-1 gap-4 lg:col-span-5 lg:grid-rows-3">
            {t.about.highlights.map((highlight, idx) => {
              const PillarIcon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
              return (
                <motion.article
                  key={highlight.index}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="surface-card-interactive flex flex-col justify-center rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-2 font-mono text-xs font-semibold tabular-nums tracking-wider ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          isLight ? 'bg-[#0284C7]' : 'bg-[#22D3EE]'
                        }`}
                      />
                      {highlight.index}
                    </span>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                        isLight
                          ? 'border-blue-200 bg-blue-50/80 text-[#2563EB]'
                          : 'border-blue-400/20 bg-[#080D1A]/80 text-[#22D3EE]'
                      }`}
                    >
                      <PillarIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <h3
                    className={`font-display mt-3 text-lg font-semibold tracking-tight ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {highlight.title}
                  </h3>

                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isLight ? 'text-[#334155]' : 'text-[#CBD5E1]/90'
                    }`}
                  >
                    {highlight.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
