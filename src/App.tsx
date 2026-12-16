import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { CertificatesSection } from './components/CertificatesSection';
import { ContactSection } from './components/ContactSection';
import { CvModal } from './components/CvModal';
import { CyberGalaxyBackground } from './components/CyberGalaxyBackground';
import { ExperienceEducationSection } from './components/ExperienceEducationSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { RoadmapSection } from './components/RoadmapSection';
import { SkillsSection } from './components/SkillsSection';
import {
  INITIAL_VERIFIED_CERTIFICATES,
  NAV_ITEMS,
  PERSONAL_PROFILE,
} from './data/portfolio';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import type {
  CertificateEntry,
  PortfolioAssetsState,
  PortfolioProject,
  ProjectScreenshot,
} from './types/portfolio';
import {
  loadCertificatesFromIndexedDb,
  syncCertificatesToIndexedDb,
} from './utils/certificateStorage';

const CONTACT_PLACEHOLDERS_KEY = 'builin_contact_placeholders_v1';

function PortfolioAppContent() {
  const { t } = useLanguage();
  const { isLight } = useTheme();
  const [activeSection, setActiveSection] = useState<string>('home');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(
    null,
  );
  const [isCvModalOpen, setIsCvModalOpen] = useState(false);

  const [emailValue, setEmailValue] = useState(PERSONAL_PROFILE.emailPlaceholder);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  const [assets, setAssets] = useState<PortfolioAssetsState>({
    portraitUrl: null,
    projectScreenshots: {},
    certificates: INITIAL_VERIFIED_CERTIFICATES,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONTACT_PLACEHOLDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { email?: string };
        if (parsed.email) {
          setEmailValue(parsed.email);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/assets')
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (cancelled) {
          return;
        }
        if (data && data.ok) {
          const nextCerts: CertificateEntry[] = Array.isArray(data.certificates)
            ? data.certificates
            : INITIAL_VERIFIED_CERTIFICATES;
          setAssets({
            portraitUrl:
              typeof data.portraitUrl === 'string' ? data.portraitUrl : null,
            projectScreenshots:
              data.projectScreenshots && typeof data.projectScreenshots === 'object'
                ? data.projectScreenshots
                : {},
            certificates: nextCerts,
          });
          await syncCertificatesToIndexedDb(nextCerts);
        } else {
          const cached = await loadCertificatesFromIndexedDb();
          if (!cancelled && cached) {
            setAssets((prev) => ({ ...prev, certificates: cached }));
          }
        }
      })
      .catch(async () => {
        const cached = await loadCertificatesFromIndexedDb();
        if (!cancelled && cached) {
          setAssets((prev) => ({ ...prev, certificates: cached }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.3, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const persistCertificatesLocally = async (nextCertificates: CertificateEntry[]) => {
    const syncResult = await syncCertificatesToIndexedDb(nextCertificates);
    if (!syncResult.ok && syncResult.quotaExceeded) {
      setStorageWarning(t.certificates.quotaError);
    } else {
      setStorageWarning(null);
    }
  };

  const handleUpdateEmailPlaceholder = (nextEmail: string) => {
    setEmailValue(nextEmail);
    try {
      window.localStorage.setItem(
        CONTACT_PLACEHOLDERS_KEY,
        JSON.stringify({ email: nextEmail }),
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handlePortraitChange = (nextPortraitUrl: string | null) => {
    setAssets((prev) => ({ ...prev, portraitUrl: nextPortraitUrl }));
  };

  const handleAddProjectScreenshot = (
    projectId: string,
    screenshot: ProjectScreenshot,
  ) => {
    setAssets((prev) => ({
      ...prev,
      projectScreenshots: {
        ...prev.projectScreenshots,
        [projectId]: [screenshot, ...(prev.projectScreenshots[projectId] ?? [])],
      },
    }));
  };

  const handleRemoveProjectScreenshot = (
    projectId: string,
    screenshotId: string,
  ) => {
    setAssets((prev) => ({
      ...prev,
      projectScreenshots: {
        ...prev.projectScreenshots,
        [projectId]: (prev.projectScreenshots[projectId] ?? []).filter(
          (item) => item.id !== screenshotId,
        ),
      },
    }));
  };

  const handleAddCertificate = (entry: CertificateEntry) => {
    setAssets((prev) => {
      const next = [entry, ...prev.certificates];
      void persistCertificatesLocally(next);
      return {
        ...prev,
        certificates: next,
      };
    });
  };

  const handleUpdateCertificate = (updated: CertificateEntry) => {
    setAssets((prev) => {
      const next = prev.certificates.map((item) =>
        item.id === updated.id ? updated : item,
      );
      void persistCertificatesLocally(next);
      return {
        ...prev,
        certificates: next,
      };
    });
  };

  const handleRemoveCertificate = (certificateId: string) => {
    setAssets((prev) => {
      const next = prev.certificates.filter((item) => item.id !== certificateId);
      void persistCertificatesLocally(next);
      return {
        ...prev,
        certificates: next,
      };
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-screen transition-colors duration-200 ${
          isLight ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#050816] text-[#F8FAFC]'
        }`}
      >
        <CyberGalaxyBackground />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#2563EB] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F8FAFC]"
        >
          {t.common.skipToContent}
        </a>

        <Navbar
          activeSection={activeSection}
          onOpenCvModal={() => setIsCvModalOpen(true)}
        />

        <main id="main-content" className="relative z-10">
          <HeroSection
            onOpenCvModal={() => setIsCvModalOpen(true)}
            portraitUrl={assets.portraitUrl}
            onPortraitChange={handlePortraitChange}
          />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection
            onSelectProject={setSelectedProject}
            projectScreenshots={assets.projectScreenshots}
          />
          <ExperienceEducationSection />
          <CertificatesSection
            certificates={assets.certificates}
            storageWarning={storageWarning}
            onDismissStorageWarning={() => setStorageWarning(null)}
            onAddCertificate={handleAddCertificate}
            onUpdateCertificate={handleUpdateCertificate}
            onRemoveCertificate={handleRemoveCertificate}
          />
          <RoadmapSection />
          <ContactSection
            emailValue={emailValue}
            onUpdateEmailPlaceholder={handleUpdateEmailPlaceholder}
          />
        </main>

        <Footer />

        <ProjectModal
          project={selectedProject}
          screenshots={
            selectedProject
              ? (assets.projectScreenshots[selectedProject.id] ?? [])
              : []
          }
          onAddScreenshot={handleAddProjectScreenshot}
          onRemoveScreenshot={handleRemoveProjectScreenshot}
          onClose={() => setSelectedProject(null)}
        />

        <CvModal
          isOpen={isCvModalOpen}
          onClose={() => setIsCvModalOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PortfolioAppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}
