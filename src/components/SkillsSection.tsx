import { useState } from 'react';
import { motion } from 'motion/react';
import { SKILL_CATEGORIES } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type { SkillLevel } from '../types/portfolio';

type SkillFilter = 'All Levels' | SkillLevel;

const LEVEL_OPTIONS: SkillFilter[] = ['All Levels', 'Practiced', 'Familiar', 'Learning'];

const LEVEL_SEGMENTS: Record<SkillLevel, number> = {
  Learning: 1,
  Familiar: 2,
  Practiced: 3,
};

export function SkillsSection() {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const [selectedLevel, setSelectedLevel] = useState<SkillFilter>('All Levels');

  const getFilterLabel = (option: SkillFilter) =>
    option === 'All Levels' ? t.skills.allLevels : t.skills.levels[option];

  return (
    <section
      id="skills"
      className={`relative overflow-hidden border-b py-20 sm:py-24 lg:py-28 ${
        isLight
          ? 'border-slate-200/90 bg-[#F8FAFC]/80'
          : 'border-white/10 bg-[#050816]/48'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-skills-glow"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div className="max-w-xl">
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
                {t.skills.kicker}
              </p>
            </div>
            <h2
              className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.skills.title}
            </h2>
            <p
              className={`mt-3 text-base leading-relaxed ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {t.skills.subtitle}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.skills.filterAria}
            className={`inline-flex flex-wrap items-center gap-1 rounded-xl border p-1 backdrop-blur-md self-start xl:flex-nowrap xl:shrink-0 ${
              isLight
                ? 'border-slate-200 bg-white/95 shadow-xs'
                : 'border-blue-400/20 bg-[#101A2E]/75'
            }`}
          >
            {LEVEL_OPTIONS.map((option) => {
              const active = selectedLevel === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSelectedLevel(option)}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-[#2563EB] text-[#F8FAFC] shadow-[0_2px_10px_-2px_rgba(37,99,235,0.6)]'
                      : isLight
                        ? 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {getFilterLabel(option)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.map((category, idx) => {
            const catId = category.id as keyof typeof t.skills.categories;
            const catTranslation = t.skills.categories[catId];
            const visibleSkills =
              selectedLevel === 'All Levels'
                ? category.skills
                : category.skills.filter((s) => s.level === selectedLevel);

            return (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="surface-card-interactive flex flex-col rounded-2xl p-6"
              >
                <div
                  className={`border-b pb-4 ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`font-display text-lg font-semibold ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {catTranslation?.title ?? category.title}
                    </h3>
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {visibleSkills.length}{' '}
                      {visibleSkills.length === 1
                        ? t.skills.skillSingular
                        : t.skills.skillPlural}
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {catTranslation?.summary ?? category.summary}
                  </p>
                </div>

                {visibleSkills.length === 0 ? (
                  <p
                    className={`py-6 text-xs ${
                      isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {t.skills.emptyPrefix} &ldquo;{getFilterLabel(selectedLevel)}&rdquo;{' '}
                    {t.skills.emptySuffix}
                  </p>
                ) : (
                  <ul
                    className={`mt-4 divide-y ${
                      isLight ? 'divide-slate-100' : 'divide-white/5'
                    }`}
                  >
                    {visibleSkills.map((skill) => {
                      const segments = LEVEL_SEGMENTS[skill.level];
                      const localizedSkillName =
                        catTranslation?.skillLabels[skill.name] ?? skill.name;
                      const localizedLevel = t.skills.levels[skill.level];
                      return (
                        <li
                          key={skill.name}
                          className="flex items-center justify-between gap-4 py-2.5 text-sm"
                        >
                          <span
                            className={
                              isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                            }
                          >
                            {localizedSkillName}
                          </span>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span
                              aria-hidden="true"
                              className="flex items-center gap-1"
                            >
                              {[1, 2, 3].map((step) => (
                                <span
                                  key={step}
                                  className={`h-1.5 w-2.5 rounded-xs ${
                                    step <= segments
                                      ? skill.level === 'Practiced'
                                        ? isLight
                                          ? 'bg-[#0284C7]'
                                          : 'bg-[#22D3EE]'
                                        : skill.level === 'Familiar'
                                          ? 'bg-[#2563EB]'
                                          : isLight
                                            ? 'bg-[#64748B]'
                                            : 'bg-[#94A3B8]'
                                      : isLight
                                        ? 'bg-slate-200'
                                        : 'bg-white/10'
                                  }`}
                                />
                              ))}
                            </span>
                            <span
                              className={`min-w-[62px] text-right font-mono text-xs ${
                                skill.level === 'Practiced'
                                  ? isLight
                                    ? 'text-[#0284C7]'
                                    : 'text-[#22D3EE]'
                                  : skill.level === 'Familiar'
                                    ? isLight
                                      ? 'text-[#2563EB]'
                                      : 'text-[#93C5FD]'
                                    : isLight
                                      ? 'text-[#475569]'
                                      : 'text-[#94A3B8]'
                              }`}
                            >
                              {localizedLevel}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
