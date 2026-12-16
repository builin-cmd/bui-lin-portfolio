import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, FolderGit2, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECT_CATEGORIES, PROJECTS } from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type {
  PortfolioProject,
  ProjectCategory,
  ProjectScreenshot,
} from '../types/portfolio';
import { filterProjects, sanitizeUrl } from '../utils/portfolioLogic';

interface ProjectsSectionProps {
  onSelectProject: (project: PortfolioProject) => void;
  projectScreenshots: Record<string, ProjectScreenshot[]>;
}

export function ProjectsSection({
  onSelectProject,
  projectScreenshots,
}: ProjectsSectionProps) {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleProjects = filterProjects(PROJECTS, selectedCategory);

  return (
    <section
      id="projects"
      className={`relative border-b py-20 sm:py-24 lg:py-28 ${
        isLight
          ? 'border-slate-200/90 bg-[#F1F5F9]/70'
          : 'border-white/10 bg-[#080D1A]/42'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div className="max-w-xl xl:max-w-lg">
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
                {t.projects.kicker}
              </p>
            </div>
            <h2
              className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.projects.title}
            </h2>
            <p
              className={`mt-3 text-base leading-relaxed ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {t.projects.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={t.projects.filterAria}
            className={`inline-flex flex-wrap items-center gap-1 rounded-xl border p-1 backdrop-blur-md self-start xl:flex-nowrap xl:shrink-0 ${
              isLight
                ? 'border-slate-200 bg-white/95 shadow-xs'
                : 'border-blue-400/20 bg-[#101A2E]/75'
            }`}
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#2563EB] text-[#F8FAFC] shadow-[0_2px_10px_-2px_rgba(37,99,235,0.6)]'
                      : isLight
                        ? 'text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {t.projects.categories[category]}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2"
        >
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, idx) => {
              const projId = project.id as keyof typeof t.projects.items;
              const projCopy = t.projects.items[projId];
              const title = projCopy?.title ?? project.title;
              const role = projCopy?.role ?? project.role;
              const statusNote = projCopy?.statusNote ?? project.statusNote;
              const shortDescription =
                projCopy?.shortDescription ?? project.shortDescription;
              const highlights = projCopy?.highlights ?? project.highlights;
              const baseThumbAlt = projCopy?.thumbnailAlt ?? project.thumbnailAlt;
              const localizedCategory = t.projects.categories[project.category];

              const uploadedList = projectScreenshots[project.id] ?? [];
              const primaryScreenshot = uploadedList[0];
              const thumbnailSrc = primaryScreenshot?.url || project.thumbnail;
              const thumbnailAlt = primaryScreenshot
                ? `${title} — ${primaryScreenshot.caption}`
                : baseThumbAlt;
              const hasFailed = Boolean(failedImages[thumbnailSrc]);
              const safeGithubUrl = sanitizeUrl(project.githubUrl);
              const previewHighlights = highlights.slice(0, 3);

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.2,
                      delay: idx * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  }}
                  exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
                  className="surface-card-interactive group flex flex-col overflow-hidden rounded-2xl"
                >
                  <div
                    className={`relative aspect-[16/10] overflow-hidden border-b ${
                      isLight
                        ? 'border-slate-200 bg-slate-900'
                        : 'border-white/10 bg-[#080D1A]'
                    }`}
                  >
                    {!hasFailed ? (
                      <img
                        src={thumbnailSrc}
                        alt={thumbnailAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [thumbnailSrc]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#101A2E] to-[#080D1A] p-6 text-center">
                        <Layers className="h-10 w-10 text-[#22D3EE]" aria-hidden="true" />
                        <p className="font-display mt-3 text-sm font-semibold text-[#F8FAFC]">
                          {title}
                        </p>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                          {localizedCategory}
                        </p>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent"
                    />

                    <div className="absolute left-4 top-4 rounded-md border border-white/15 bg-[#080D1A]/85 px-2.5 py-1 backdrop-blur-md">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#22D3EE]">
                        {project.number}
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#F8FAFC]/95">
                        {uploadedList.length > 0
                          ? `${uploadedList.length} ${
                              uploadedList.length === 1
                                ? t.projects.realScreenshotSingular
                                : t.projects.realScreenshotPlural
                            }`
                          : statusNote}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p
                      className={`text-xs font-medium ${
                        isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                      }`}
                    >
                      {localizedCategory} <span aria-hidden="true">·</span> {role}
                    </p>

                    <h3
                      className={`font-display mt-2 text-xl font-bold tracking-tight sm:text-[22px] ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {title}
                    </h3>

                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${
                        isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {shortDescription}
                    </p>

                    <ul
                      className={`mt-4 space-y-1.5 border-t pt-4 ${
                        isLight ? 'border-slate-200' : 'border-white/10'
                      }`}
                    >
                      {previewHighlights.map((highlight) => (
                        <li
                          key={highlight}
                          className={`flex items-start gap-2 text-xs ${
                            isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
                          }`}
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>

                    <p
                      className={`mt-4 border-t pt-4 font-mono text-xs leading-relaxed ${
                        isLight
                          ? 'border-slate-200 text-[#475569]'
                          : 'border-white/10 text-[#94A3B8]'
                      }`}
                    >
                      {project.technologies.join(' · ')}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-[#F8FAFC] whitespace-nowrap shrink-0 shadow-[0_4px_14px_-4px_rgba(37,99,235,0.6)] transition-colors duration-150 hover:bg-[#1D4ED8]"
                      >
                        <span>{t.projects.viewDetails}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <a
                        href={safeGithubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                          isLight
                            ? 'border-slate-300 bg-white text-[#334155] hover:border-[#2563EB] hover:text-[#0F172A]'
                            : 'border-white/15 bg-[#080D1A] text-[#94A3B8] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]'
                        }`}
                      >
                        <FolderGit2
                          className={`h-3.5 w-3.5 ${
                            isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          {project.isGithubPlaceholder
                            ? t.projects.githubPlaceholder
                            : t.projects.github}
                        </span>
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
