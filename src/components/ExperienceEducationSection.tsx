import { CheckCircle2, GraduationCap, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { EXPERIENCE_ITEMS } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

export function ExperienceEducationSection() {
  const { t } = useLanguage();
  const { isLight } = useTheme();

  return (
    <>
      <section
        id="experience"
        className={`relative border-b py-20 sm:py-24 lg:py-28 ${
          isLight
            ? 'border-slate-200/90 bg-[#F8FAFC]/80'
            : 'border-white/10 bg-[#050816]/54'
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
                {t.experience.kicker}
              </p>
            </div>
            <h2
              className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.experience.title}
            </h2>
            <p
              className={`mt-3 text-base leading-relaxed ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {t.experience.subtitle}
            </p>
          </div>

          <div className="relative mt-12 pl-8 sm:pl-10">
            <div
              aria-hidden="true"
              className={`absolute bottom-2 left-3 top-2 w-px bg-gradient-to-b to-transparent sm:left-4 ${
                isLight
                  ? 'from-[#0284C7]/70 via-[#2563EB]/40'
                  : 'from-[#22D3EE]/70 via-[#2563EB]/40'
              }`}
            />

            {EXPERIENCE_ITEMS.map((item) => {
              const expCopy =
                item.id === 'snac-group-3-leader'
                  ? t.experience.items['snac-group-3-leader']
                  : item;
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="surface-card relative rounded-2xl p-6 sm:p-8"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-8 top-8 flex h-6 w-6 items-center justify-center rounded-full border sm:-left-9 ${
                      isLight
                        ? 'border-[#0284C7] bg-white shadow-[0_0_0_4px_#F8FAFC]'
                        : 'border-[#22D3EE] bg-[#080D1A] shadow-[0_0_0_4px_#080D1A]'
                    }`}
                  >
                    <Users
                      className={`h-3 w-3 ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                    />
                  </span>

                  <div
                    className={`flex flex-col justify-between gap-2 border-b pb-5 sm:flex-row sm:items-start ${
                      isLight ? 'border-slate-200' : 'border-white/10'
                    }`}
                  >
                    <div>
                      <p
                        className={`font-mono text-xs ${
                          isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                        }`}
                      >
                        {expCopy.contextLabel} · {expCopy.periodLabel}
                      </p>
                      <h3
                        className={`font-display mt-1.5 text-xl font-bold sm:text-2xl ${
                          isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                        }`}
                      >
                        {expCopy.role}
                      </h3>
                      <p
                        className={`mt-1 text-sm font-medium ${
                          isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {expCopy.organization}
                      </p>
                    </div>
                  </div>

                  <p
                    className={`mt-5 max-w-[68ch] text-sm leading-relaxed ${
                      isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {expCopy.summary}
                  </p>

                  <div className="mt-6">
                    <p
                      className={`text-xs font-semibold tracking-wide ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {t.experience.responsibilitiesHeading}
                    </p>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {expCopy.responsibilities.map((resp) => (
                        <li
                          key={resp}
                          className={`flex items-start gap-2.5 text-sm ${
                            isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
                          }`}
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="education"
        className={`relative border-b py-20 sm:py-24 lg:py-28 ${
          isLight
            ? 'border-slate-200/90 bg-[#F1F5F9]/75'
            : 'border-white/10 bg-[#080D1A]/56'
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
                {t.education.kicker}
              </p>
            </div>
            <h2
              className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.education.title}
            </h2>
          </div>

          <div className="relative mt-12 pl-8 sm:pl-10">
            <div
              aria-hidden="true"
              className={`absolute bottom-2 left-3 top-2 w-px bg-gradient-to-b to-transparent sm:left-4 ${
                isLight
                  ? 'from-[#2563EB]/70 via-[#0284C7]/40'
                  : 'from-[#2563EB]/70 via-[#22D3EE]/40'
              }`}
            />

            <motion.article
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="surface-card relative rounded-2xl p-6 sm:p-8"
            >
              <span
                aria-hidden="true"
                className={`absolute -left-8 top-8 flex h-6 w-6 items-center justify-center rounded-full border sm:-left-9 ${
                  isLight
                    ? 'border-[#2563EB] bg-white shadow-[0_0_0_4px_#F1F5F9]'
                    : 'border-[#2563EB] bg-[#080D1A] shadow-[0_0_0_4px_#080D1A]'
                }`}
              >
                <GraduationCap
                  className={`h-3.5 w-3.5 ${
                    isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                  }`}
                />
              </span>

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p
                    className={`font-mono text-xs ${
                      isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                    }`}
                  >
                    {t.education.level} · {t.education.location}
                  </p>
                  <h3
                    className={`font-display mt-1.5 text-2xl font-bold ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.education.institution}
                  </h3>
                  <p
                    className={`mt-1.5 text-base font-medium ${
                      isLight ? 'text-[#2563EB]' : 'text-[#93C5FD]'
                    }`}
                  >
                    {t.education.program}
                  </p>
                  <p
                    className={`mt-4 max-w-[62ch] text-sm leading-relaxed ${
                      isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {t.education.overview}
                  </p>
                </div>

                <div
                  className={`border-t pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 ${
                    isLight ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold tracking-wide ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.education.focusAreasHeading}
                  </p>
                  <ul
                    className={`mt-4 divide-y ${
                      isLight ? 'divide-slate-200' : 'divide-white/10'
                    }`}
                  >
                    {t.education.focusAreas.map((area, idx) => (
                      <li
                        key={area}
                        className="flex items-center justify-between py-2.5 text-sm"
                      >
                        <span
                          className={
                            isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                          }
                        >
                          {area}
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.article>
          </div>
        </div>
      </section>
    </>
  );
}
