import { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

export function RoadmapSection() {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const [activeIndex, setActiveIndex] = useState(1);
  const prefersReducedMotion = useReducedMotion();

  const stages = t.roadmap.stages;
  const activeStage = stages[activeIndex] ?? stages[0];
  const totalStages = stages.length;

  const formatIndex = (idx: number) => String(idx + 1).padStart(2, '0');
  const formatMilestoneCount = (count: number) =>
    `${count} ${count === 1 ? t.roadmap.milestoneSingular : t.roadmap.milestonePlural}`;

  const handlePrevStage = () => {
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalStages - 1));
  };

  const handleNextStage = () => {
    setActiveIndex((prev) => (prev < totalStages - 1 ? prev + 1 : 0));
  };

  return (
    <section
      id="roadmap"
      className={`relative border-b py-20 sm:py-24 lg:py-28 ${
        isLight
          ? 'border-slate-200/90 bg-[#F1F5F9]/75'
          : 'border-white/10 bg-[#080D1A]/50'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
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
                {t.roadmap.kicker}
              </p>
            </div>
            <h2
              className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.roadmap.title}
            </h2>
            <p
              className={`mt-3 text-base leading-relaxed ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {t.roadmap.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-end">
            <span
              className={`font-mono text-xs font-medium tabular-nums ${
                isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
              }`}
            >
              {formatIndex(activeIndex)} / {formatIndex(totalStages - 1)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevStage}
                aria-label={t.roadmap.previousStageAria}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                  isLight
                    ? 'border-slate-200 bg-white text-[#0F172A] shadow-xs hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:ring-[#2563EB]'
                    : 'border-white/12 bg-[#0E182C]/80 text-[#F8FAFC] hover:border-[#22D3EE]/55 hover:text-[#22D3EE] focus-visible:ring-[#22D3EE]'
                }`}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextStage}
                aria-label={t.roadmap.nextStageAria}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                  isLight
                    ? 'border-slate-200 bg-white text-[#0F172A] shadow-xs hover:border-[#2563EB] hover:text-[#2563EB] focus-visible:ring-[#2563EB]'
                    : 'border-white/12 bg-[#0E182C]/80 text-[#F8FAFC] hover:border-[#22D3EE]/55 hover:text-[#22D3EE] focus-visible:ring-[#22D3EE]'
                }`}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop horizontal progression track */}
        <div
          role="group"
          aria-label={t.roadmap.progressionAria}
          className="relative mt-10 hidden lg:block"
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[12.5%] right-[12.5%] top-[18px] h-px ${
              isLight ? 'bg-slate-300' : 'bg-white/12'
            }`}
          >
            <div
              className={`h-full w-full origin-left bg-gradient-to-r transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isLight
                  ? 'from-[#2563EB] to-[#0284C7]'
                  : 'from-[#2563EB] to-[#22D3EE]'
              }`}
              style={{
                transform: `scaleX(${totalStages > 1 ? activeIndex / (totalStages - 1) : 1})`,
              }}
            />
          </div>

          <div className="relative grid grid-cols-4 gap-4">
            {stages.map((stage, idx) => {
              const isSelected = activeIndex === idx;
              const isCurrentFocus = idx === 1;
              const isReached = idx <= activeIndex;

              return (
                <button
                  key={stage.stage}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isSelected}
                  className={`group flex flex-col items-center rounded-xl px-2 py-1 text-center focus-visible:outline-none focus-visible:ring-2 ${
                    isLight
                      ? 'focus-visible:ring-[#2563EB]'
                      : 'focus-visible:ring-[#22D3EE]'
                  }`}
                >
                  <span
                    className={`relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl border font-mono text-xs font-semibold tabular-nums transition-all duration-200 ${
                      isSelected
                        ? isLight
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] shadow-[0_0_18px_-4px_rgba(37,99,235,0.32)]'
                          : 'border-[#22D3EE] bg-[#13203A] text-[#22D3EE] shadow-[0_0_20px_-4px_rgba(34,211,238,0.55)]'
                        : isReached
                          ? isLight
                            ? 'border-[#2563EB]/60 bg-white text-[#2563EB] group-hover:border-[#2563EB]'
                            : 'border-[#2563EB]/70 bg-[#101A2E] text-[#93C5FD] group-hover:border-[#22D3EE]/60 group-hover:text-[#F8FAFC]'
                          : isLight
                            ? 'border-slate-300 bg-white text-[#475569] group-hover:border-[#2563EB]/50 group-hover:text-[#0F172A]'
                            : 'border-white/15 bg-[#0B1222] text-[#94A3B8] group-hover:border-[#22D3EE]/45 group-hover:text-[#F8FAFC]'
                    }`}
                  >
                    {formatIndex(idx)}
                  </span>

                  <span
                    className={`mt-2.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? isLight
                          ? 'text-[#0F172A]'
                          : 'text-[#F8FAFC]'
                        : isLight
                          ? 'text-[#475569] group-hover:text-[#0F172A]'
                          : 'text-[#94A3B8] group-hover:text-[#F8FAFC]'
                    }`}
                  >
                    {stage.title}
                  </span>

                  <span
                    className={`mt-0.5 text-[11px] font-medium ${
                      isCurrentFocus || isSelected
                        ? isLight
                          ? 'text-[#0284C7]'
                          : 'text-[#22D3EE]'
                        : isLight
                          ? 'text-[#64748B]'
                          : 'text-[#94A3B8]/80'
                    }`}
                  >
                    {stage.status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tablet & mobile responsive progression selector */}
        <div
          role="group"
          aria-label={t.roadmap.progressionAria}
          className="mt-8 grid grid-cols-2 gap-2.5 lg:hidden"
        >
          {stages.map((stage, idx) => {
            const isSelected = activeIndex === idx;
            const isCurrentFocus = idx === 1;
            return (
              <button
                key={stage.stage}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-pressed={isSelected}
                className={`flex min-h-[48px] flex-col justify-center gap-0.5 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? isLight
                      ? 'border-[#2563EB] bg-blue-50/90 text-[#0F172A] shadow-xs focus-visible:ring-[#2563EB]'
                      : 'border-[#22D3EE]/80 bg-[#13203A]/90 text-[#F8FAFC] focus-visible:ring-[#22D3EE]'
                    : isLight
                      ? 'border-slate-200 bg-white text-[#475569] hover:border-[#2563EB]/45 hover:text-[#0F172A] focus-visible:ring-[#2563EB]'
                      : 'border-white/12 bg-[#0E182C]/75 text-[#94A3B8] hover:border-[#22D3EE]/40 hover:text-[#F8FAFC] focus-visible:ring-[#22D3EE]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      isSelected
                        ? isLight
                          ? 'text-[#2563EB]'
                          : 'text-[#22D3EE]'
                        : isLight
                          ? 'text-[#0284C7]'
                          : 'text-[#93C5FD]'
                    }`}
                  >
                    {formatIndex(idx)}
                  </span>
                  <span
                    className={`text-[10px] font-medium ${
                      isCurrentFocus || isSelected
                        ? isLight
                          ? 'text-[#0284C7]'
                          : 'text-[#22D3EE]'
                        : isLight
                          ? 'text-[#64748B]'
                          : 'text-[#94A3B8]'
                    }`}
                  >
                    {stage.status}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold leading-snug ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {stage.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* 4 Stage Cards */}
        <div className="mt-6 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:mt-8 lg:grid-cols-4">
          {stages.map((stage, idx) => {
            const isSelected = activeIndex === idx;
            const isCurrentFocus = idx === 1;

            return (
              <motion.button
                key={stage.stage}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-pressed={isSelected}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.38,
                  delay: prefersReducedMotion ? 0 : idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`group relative flex h-full flex-col rounded-2xl border p-6 text-left backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? isLight
                      ? 'border-[#2563EB] bg-blue-50/75 shadow-[0_18px_38px_-18px_rgba(37,99,235,0.28)] focus-visible:ring-[#2563EB]'
                      : 'border-[#22D3EE]/80 bg-[#13203A]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_22px_44px_-22px_rgba(37,99,235,0.6),0_0_24px_-12px_rgba(34,211,238,0.34)] focus-visible:ring-[#22D3EE]'
                    : isLight
                      ? 'border-slate-200 bg-white/95 shadow-[0_12px_28px_-18px_rgba(15,23,42,0.12)] hover:-translate-y-0.5 hover:border-[#2563EB]/50 hover:bg-white focus-visible:ring-[#2563EB]'
                      : 'border-blue-400/18 bg-[#0E182C]/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_14px_32px_-20px_rgba(5,8,22,0.8)] hover:-translate-y-0.5 hover:border-[#22D3EE]/45 hover:bg-[#13203A]/85 focus-visible:ring-[#22D3EE]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-3">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isSelected || isCurrentFocus
                        ? isLight
                          ? 'text-[#0284C7]'
                          : 'text-[#22D3EE]'
                        : isLight
                          ? 'text-[#2563EB]'
                          : 'text-[#93C5FD]'
                    }`}
                  >
                    {stage.stage}
                  </span>
                  <span
                    className={`shrink-0 whitespace-nowrap text-xs font-medium ${
                      isCurrentFocus || isSelected
                        ? isLight
                          ? 'text-[#0284C7]'
                          : 'text-[#22D3EE]'
                        : isLight
                          ? 'text-[#64748B]'
                          : 'text-[#94A3B8]'
                    }`}
                  >
                    {stage.status}
                  </span>
                </div>

                <h3
                  className={`font-display mt-3 text-lg font-bold leading-snug ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {stage.title}
                </h3>

                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    isLight ? 'text-[#334155]' : 'text-[#CBD5E1]'
                  }`}
                >
                  {stage.summary}
                </p>

                <ul
                  className={`mt-5 w-full flex-1 space-y-2.5 border-t pt-4 ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  {stage.milestones.map((milestone) => (
                    <li
                      key={milestone}
                      className={`flex items-start gap-2.5 text-xs leading-relaxed ${
                        isLight ? 'text-[#1E293B]' : 'text-[#F8FAFC]/92'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 transition-colors ${
                          isSelected
                            ? isLight
                              ? 'text-[#2563EB]'
                              : 'text-[#22D3EE]'
                            : isLight
                              ? 'text-[#0284C7]/85 group-hover:text-[#2563EB]'
                              : 'text-[#60A5FA]/85 group-hover:text-[#22D3EE]/85'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{milestone}</span>
                    </li>
                  ))}
                </ul>

                <div
                  className={`mt-5 flex w-full items-center justify-between gap-2 border-t pt-3.5 text-[11px] ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums ${
                      isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {formatMilestoneCount(stage.milestones.length)}
                  </span>
                  <span
                    className={`font-medium transition-colors ${
                      isSelected
                        ? isLight
                          ? 'text-[#2563EB]'
                          : 'text-[#22D3EE]'
                        : isLight
                          ? 'text-[#475569] group-hover:text-[#0F172A]'
                          : 'text-[#94A3B8] group-hover:text-[#F8FAFC]'
                    }`}
                  >
                    {isSelected
                      ? t.roadmap.inspectingLabel
                      : t.roadmap.inspectStageLabel}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Concise Active Stage Inspection Panel */}
        <div
          aria-live="polite"
          className="surface-card mt-6 rounded-2xl p-6 sm:p-7"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeIndex}-${activeStage.title}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Compass
                      className={`h-3.5 w-3.5 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`font-mono font-semibold ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                    >
                      {activeStage.stage}
                    </span>
                    <span
                      aria-hidden="true"
                      className={isLight ? 'text-slate-300' : 'text-white/25'}
                    >
                      ·
                    </span>
                    <span
                      className={`font-medium ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {activeStage.status}
                    </span>
                    <span
                      aria-hidden="true"
                      className={isLight ? 'text-slate-300' : 'text-white/25'}
                    >
                      ·
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {formatMilestoneCount(activeStage.milestones.length)}
                    </span>
                  </div>

                  <h3
                    className={`font-display mt-2 text-xl font-bold ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {activeStage.title}
                  </h3>
                  <p
                    className={`mt-1.5 max-w-3xl text-sm leading-relaxed ${
                      isLight ? 'text-[#334155]' : 'text-[#CBD5E1]'
                    }`}
                  >
                    {activeStage.summary}
                  </p>
                </div>

                <div
                  className={`shrink-0 font-mono text-xs tabular-nums ${
                    isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                  }`}
                >
                  {t.roadmap.activeStageLabel}:{' '}
                  <span
                    className={`font-semibold ${
                      isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                    }`}
                  >
                    {formatIndex(activeIndex)}
                  </span>{' '}
                  {t.roadmap.stageOfLabel}{' '}
                  <span>{formatIndex(totalStages - 1)}</span>
                </div>
              </div>

              <ol
                className={`mt-5 grid grid-cols-1 gap-x-8 gap-y-3 border-t pt-5 sm:grid-cols-2 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                {activeStage.milestones.map((milestone, mIdx) => (
                  <li
                    key={milestone}
                    className={`flex items-start gap-3 border-b pb-2.5 text-sm leading-relaxed ${
                      isLight
                        ? 'border-slate-200/80 text-[#0F172A]'
                        : 'border-white/8 text-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 font-mono text-xs font-semibold tabular-nums ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                    >
                      {formatIndex(mIdx)}
                    </span>
                    <span>{milestone}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
