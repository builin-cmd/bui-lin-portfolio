import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FolderGit2,
  ImagePlus,
  Layers,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type { PortfolioProject, ProjectScreenshot } from '../types/portfolio';
import { formatFileSize, optimizeImageFile } from '../utils/imageOptimizer';
import { sanitizeUrl } from '../utils/portfolioLogic';

interface ProjectModalProps {
  project: PortfolioProject | null;
  screenshots: ProjectScreenshot[];
  onAddScreenshot: (projectId: string, screenshot: ProjectScreenshot) => void;
  onRemoveScreenshot: (projectId: string, screenshotId: string) => void;
  onClose: () => void;
}

export function ProjectModal({
  project,
  screenshots,
  onAddScreenshot,
  onRemoveScreenshot,
  onClose,
}: ProjectModalProps) {
  const { language, t } = useLanguage();
  const { isLight } = useTheme();
  const [imgFailed, setImgFailed] = useState(false);
  const [activeScreenshotId, setActiveScreenshotId] = useState<string | null>(
    null,
  );
  const [captionInput, setCaptionInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImgFailed(false);
    setActiveScreenshotId(null);
    setUploadStatus(null);
    setUploadError(null);
    setCaptionInput('');
  }, [project?.id]);

  useEffect(() => {
    setUploadStatus(null);
    setUploadError(null);
  }, [language]);

  useEffect(() => {
    setActiveScreenshotId((currentId) => {
      if (currentId && screenshots.some((item) => item.id === currentId)) {
        return currentId;
      }
      return screenshots[0]?.id ?? null;
    });
  }, [screenshots]);

  useEffect(() => {
    if (!project) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  const localizedProject =
    t.projects.items[project.id as keyof typeof t.projects.items];
  const displayTitle = localizedProject?.title ?? project.title;
  const displayRole = localizedProject?.role ?? project.role;
  const displayStatusNote = localizedProject?.statusNote ?? project.statusNote;
  const displayFullDescription =
    localizedProject?.fullDescription ?? project.fullDescription;
  const displayHighlights = localizedProject?.highlights ?? project.highlights;
  const displayThumbnailAlt =
    localizedProject?.thumbnailAlt ?? project.thumbnailAlt;
  const displayCategory =
    t.projects.categories[project.category] ?? project.category;

  const activeScreenshot =
    screenshots.find((item) => item.id === activeScreenshotId) ??
    screenshots[0] ??
    null;
  const heroSrc = activeScreenshot?.url || project.thumbnail;
  const heroAlt = activeScreenshot
    ? `${displayTitle} — ${activeScreenshot.caption}`
    : displayThumbnailAlt;
  const safeGithubUrl = sanitizeUrl(project.githubUrl);

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setUploading(true);
    setUploadStatus(null);
    setUploadError(null);

    try {
      const optimized = await optimizeImageFile(file, {
        maxDimension: 1600,
        quality: 0.85,
      });

      const response = await fetch('/api/assets/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          dataUrl: optimized.dataUrl,
          caption: captionInput.trim() || file.name.replace(/\.[^.]+$/, ''),
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        screenshot?: ProjectScreenshot;
        error?: string;
      };

      if (!response.ok || !data.ok || !data.screenshot) {
        throw new Error(data.error ?? t.projects.modal.screenshotUploadError);
      }

      onAddScreenshot(project.id, data.screenshot);
      setActiveScreenshotId(data.screenshot.id);
      setCaptionInput('');
      setUploadStatus(
        `${t.projects.modal.screenshotOptimizedPrefix} (${formatFileSize(optimized.originalBytes)} ${t.common.optimizeArrow} ${formatFileSize(optimized.optimizedBytes)})`,
      );
    } catch (error) {
      setUploadError(
        language === 'en' && error instanceof Error
          ? error.message
          : t.projects.modal.screenshotUploadError,
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteScreenshot = async (screenshotId: string) => {
    try {
      const response = await fetch(
        `/api/assets/project/${encodeURIComponent(project.id)}/${encodeURIComponent(screenshotId)}`,
        { method: 'DELETE' },
      );
      if (response.ok) {
        onRemoveScreenshot(project.id, screenshotId);
      }
    } catch {
      setUploadError(t.projects.modal.screenshotRemoveError);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${
        isLight ? 'bg-slate-900/55' : 'bg-[#080D1A]/85'
      }`}
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border shadow-2xl ${
          isLight
            ? 'border-slate-200 bg-white text-[#0F172A]'
            : 'border-white/15 bg-[#101A2E]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative aspect-[16/9] overflow-hidden border-b bg-[#080D1A] ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          {!imgFailed ? (
            <img
              src={heroSrc}
              alt={heroAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full bg-[#080D1A] object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#101A2E] to-[#080D1A]">
              <Layers className="h-12 w-12 text-[#22D3EE]" aria-hidden="true" />
              <p className="font-display mt-3 text-base font-semibold text-[#F8FAFC]">
                {displayTitle}
              </p>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/25 to-transparent"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label={`${t.projects.modal.closeAriaPrefix} ${displayTitle}`}
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-[#080D1A]/85 text-[#F8FAFC] transition-colors hover:border-[#22D3EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <p className="font-mono text-xs text-[#22D3EE]">
              {t.projects.modal.projectPrefix} {project.number} · {displayCategory} ·{' '}
              {activeScreenshot ? activeScreenshot.caption : displayStatusNote}
            </p>
            <h2
              id="project-modal-title"
              className="font-display mt-1 text-2xl font-bold text-[#F8FAFC] sm:text-3xl"
            >
              {displayTitle}
            </h2>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div
            className={`rounded-xl border p-4 ${
              isLight
                ? 'border-slate-200 bg-slate-50'
                : 'border-white/10 bg-[#080D1A]'
            }`}
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3
                  className={`font-display text-sm font-semibold ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.projects.modal.screenshotsTitle}
                </h3>
                <p
                  className={`mt-0.5 text-xs ${
                    isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                  }`}
                >
                  {t.projects.modal.screenshotsHint}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={captionInput}
                  onChange={(e) => setCaptionInput(e.target.value)}
                  placeholder={t.projects.modal.captionPlaceholder}
                  aria-label={t.projects.modal.captionAria}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs ${
                    isLight
                      ? 'border-slate-300 bg-white text-[#0F172A] placeholder:text-slate-400'
                      : 'border-white/15 bg-[#101A2E] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                  }`}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  aria-label={t.projects.modal.uploadScreenshotAria}
                  onChange={handleFileSelected}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] whitespace-nowrap transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploading
                      ? t.projects.modal.optimizing
                      : t.projects.modal.uploadScreenshot}
                  </span>
                </button>
              </div>
            </div>

            {uploadStatus && (
              <p
                className={`mt-2 font-mono text-[11px] ${
                  isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                }`}
              >
                {uploadStatus}
              </p>
            )}
            {uploadError && (
              <p
                className={`mt-2 text-xs ${
                  isLight ? 'text-red-600' : 'text-red-400'
                }`}
              >
                {uploadError}
              </p>
            )}

            {screenshots.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {screenshots.map((shot) => {
                  const isActive = shot.id === activeScreenshot?.id;
                  return (
                    <div
                      key={shot.id}
                      className={`group relative overflow-hidden rounded-lg border ${
                        isActive
                          ? isLight
                            ? 'border-[#2563EB]'
                            : 'border-[#22D3EE]'
                          : isLight
                            ? 'border-slate-200'
                            : 'border-white/10'
                      } ${isLight ? 'bg-white' : 'bg-[#101A2E]'}`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveScreenshotId(shot.id)}
                        className="block w-full text-left"
                      >
                        <img
                          src={shot.url}
                          alt={shot.caption}
                          className="aspect-[16/10] w-full object-cover"
                        />
                        <p
                          className={`truncate px-2.5 py-1.5 text-[11px] ${
                            isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                          }`}
                        >
                          {shot.caption}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteScreenshot(shot.id)}
                        aria-label={`${t.projects.modal.removeScreenshotAriaPrefix} ${shot.caption}`}
                        className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#080D1A]/85 text-[#94A3B8] transition-colors hover:border-red-400/50 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div
            className={`grid grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-2 ${
              isLight
                ? 'border-slate-200 bg-slate-50'
                : 'border-white/10 bg-[#080D1A]'
            }`}
          >
            <div>
              <p
                className={`text-xs ${
                  isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                }`}
              >
                {t.projects.modal.myRole}
              </p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                }`}
              >
                {displayRole}
              </p>
            </div>
            <div>
              <p
                className={`text-xs ${
                  isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                }`}
              >
                {t.projects.modal.projectContext}
              </p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                }`}
              >
                {displayStatusNote}
              </p>
            </div>
          </div>

          <div>
            <h3
              className={`font-display text-base font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.projects.modal.overview}
            </h3>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {displayFullDescription}
            </p>
          </div>

          <div>
            <h3
              className={`font-display text-base font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.projects.modal.keyHighlights}
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {displayHighlights.map((item) => (
                <li
                  key={item}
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
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3
              className={`font-display text-base font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.projects.modal.technologiesUsed}
            </h3>
            <p
              className={`mt-2 font-mono text-xs leading-relaxed ${
                isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
              }`}
            >
              {project.technologies.join(' · ')}
            </p>
          </div>

          <div
            className={`flex flex-wrap items-center justify-between gap-4 border-t pt-5 ${
              isLight ? 'border-slate-200' : 'border-white/10'
            }`}
          >
            <a
              href={safeGithubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                isLight
                  ? 'border-slate-300 bg-white text-[#0F172A] hover:border-[#2563EB]'
                  : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] hover:border-[#22D3EE]'
              }`}
            >
              <FolderGit2
                className={`h-4 w-4 ${
                  isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                }`}
                aria-hidden="true"
              />
              <span>
                {project.isGithubPlaceholder
                  ? t.projects.modal.githubProfilePlaceholder
                  : t.projects.modal.githubRepoLink}
              </span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1D4ED8]"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
