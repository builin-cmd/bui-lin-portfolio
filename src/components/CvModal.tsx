import { useEffect } from 'react';
import { Download, FileText, Printer, X } from 'lucide-react';
import {
  ABOUT_HIGHLIGHTS,
  EDUCATION_DATA,
  EXPERIENCE_ITEMS,
  PERSONAL_PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import { generateCvDocumentText } from '../utils/portfolioLogic';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CvModal({ isOpen, onClose }: CvModalProps) {
  const { language, t } = useLanguage();
  const { isLight } = useTheme();

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const expLeader = t.experience.items['snac-group-3-leader'];

  const handleDownloadTextCv = () => {
    const content = generateCvDocumentText({
      profile: PERSONAL_PROFILE,
      highlights: ABOUT_HIGHLIGHTS,
      skills: SKILL_CATEGORIES,
      projects: PROJECTS,
      experience: EXPERIENCE_ITEMS,
      education: EDUCATION_DATA,
      lang: language,
    });
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = t.cv.downloadFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${
        isLight ? 'bg-slate-900/55' : 'bg-[#080D1A]/85'
      }`}
      onClick={onClose}
    >
      <div
        className={`max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 shadow-2xl sm:p-8 ${
          isLight
            ? 'border-slate-200 bg-white text-[#0F172A]'
            : 'border-white/15 bg-[#101A2E]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`flex items-start justify-between gap-4 border-b pb-5 ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          <div>
            <p
              className={`font-mono text-xs ${
                isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
              }`}
            >
              {t.cv.kicker}
            </p>
            <h2
              id="cv-modal-title"
              className={`font-display mt-1 text-2xl font-bold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {PERSONAL_PROFILE.fullName}
            </h2>
            <p
              className={`mt-1 text-sm ${
                isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
              }`}
            >
              {t.cv.profileTitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.cv.closeAria}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
              isLight
                ? 'border-slate-200 bg-slate-50 text-[#475569] hover:text-[#0F172A]'
                : 'border-white/10 bg-[#080D1A] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div
          className={`mt-6 space-y-6 text-sm ${
            isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
          }`}
        >
          <div>
            <h3
              className={`font-display text-sm font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.cv.educationHeading}
            </h3>
            <p className="mt-1">
              {t.education.institution} — {t.education.program} ({t.education.level})
            </p>
          </div>

          <div>
            <h3
              className={`font-display text-sm font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.cv.experienceHeading}
            </h3>
            <p className="mt-1">
              {expLeader.role} · {expLeader.organization}
            </p>
          </div>

          <div>
            <h3
              className={`font-display text-sm font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.cv.focusAreasHeading}
            </h3>
            <p className="mt-1">{t.education.focusAreas.join(' · ')}</p>
          </div>

          <div
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              isLight
                ? 'border-slate-200 bg-slate-50 text-[#475569]'
                : 'border-white/10 bg-[#080D1A] text-[#94A3B8]'
            }`}
          >
            <div
              className={`flex items-center gap-2 font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              <FileText
                className={`h-4 w-4 ${
                  isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                }`}
                aria-hidden="true"
              />
              <span>{t.cv.noticeTitle}</span>
            </div>
            <p className="mt-1.5">
              {t.cv.noticeBodyBeforePath}{' '}
              <code
                className={`font-mono ${
                  isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                }`}
              >
                src/data/portfolio.ts
              </code>{' '}
              {t.cv.noticeBodyAfterPath}
            </p>
          </div>
        </div>

        <div
          className={`mt-6 flex flex-wrap items-center justify-end gap-3 border-t pt-5 ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          <button
            type="button"
            onClick={() => window.print()}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              isLight
                ? 'border-slate-300 bg-white text-[#0F172A] hover:border-[#2563EB]'
                : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] hover:border-[#22D3EE]/50'
            }`}
          >
            <Printer
              className={`h-4 w-4 ${
                isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
              }`}
              aria-hidden="true"
            />
            <span>{t.cv.printBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTextCv}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1D4ED8]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{t.cv.downloadTxtBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
