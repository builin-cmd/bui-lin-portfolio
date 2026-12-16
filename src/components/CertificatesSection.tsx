import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CERTIFICATE_CATEGORIES,
  CERTIFICATE_FILTER_GROUPS,
} from '../data/portfolio';
import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';
import type {
  CertificateCategory,
  CertificateEntry,
  CertificateFilterGroup,
} from '../types/portfolio';
import { formatFileSize, optimizeImageFile } from '../utils/imageOptimizer';
import {
  filterCertificates,
  getCertificateFilterGroup,
  sanitizeUrl,
  validateCertificateInput,
} from '../utils/portfolioLogic';

interface CertificatesSectionProps {
  certificates: CertificateEntry[];
  storageWarning?: string | null;
  onDismissStorageWarning?: () => void;
  onAddCertificate: (entry: CertificateEntry) => void;
  onUpdateCertificate: (entry: CertificateEntry) => void;
  onRemoveCertificate: (id: string) => void;
}

type CertificateFormErrors = Partial<
  Record<
    'title' | 'organization' | 'date' | 'creditHours' | 'verificationUrl',
    string
  >
>;

export function CertificatesSection({
  certificates,
  storageWarning,
  onDismissStorageWarning,
  onAddCertificate,
  onUpdateCertificate,
  onRemoveCertificate,
}: CertificatesSectionProps) {
  const { language, t } = useLanguage();
  const { isLight } = useTheme();

  const [activeFilter, setActiveFilter] =
    useState<CertificateFilterGroup>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificateEntry | null>(null);
  const [selectedCert, setSelectedCert] = useState<CertificateEntry | null>(
    null,
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Modal form fields
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<CertificateCategory>(
    CERTIFICATE_CATEGORIES[0],
  );
  const [credentialId, setCredentialId] = useState('');
  const [creditHours, setCreditHours] = useState('');
  const [verificationUrl, setVerificationUrl] = useState('');

  // Image upload & optimization state
  const [optimizedDataUrl, setOptimizedDataUrl] = useState<string>('');
  const [existingImageUrl, setExistingImageUrl] = useState<string>('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [optimizationNote, setOptimizationNote] = useState<string | null>(null);
  const [isModalDragActive, setIsModalDragActive] = useState(false);
  const [isCardDragActive, setIsCardDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<CertificateFormErrors>({});

  const modalFileInputRef = useRef<HTMLInputElement>(null);
  const cardFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFormErrors({});
    setSubmitError(null);
  }, [language]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false);
        setSelectedCert(null);
        setPendingDeleteId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const resetFormFields = (defaultCat?: CertificateCategory) => {
    setEditingCert(null);
    setTitle('');
    setOrganization('');
    setDate('');
    setCategory(defaultCat ?? CERTIFICATE_CATEGORIES[0]);
    setCredentialId('');
    setCreditHours('');
    setVerificationUrl('');
    setOptimizedDataUrl('');
    setExistingImageUrl('');
    setRemoveExistingImage(false);
    setOptimizationNote(null);
    setFormErrors({});
    setSubmitError(null);
  };

  const openAddModal = (defaultCat?: CertificateCategory) => {
    resetFormFields(defaultCat);
    setIsModalOpen(true);
  };

  const openEditModal = (cert: CertificateEntry) => {
    setEditingCert(cert);
    setTitle(cert.title);
    setOrganization(cert.organization);
    setDate(cert.date);
    setCategory(cert.category);
    setCredentialId(cert.credentialId ?? '');
    setCreditHours(
      typeof cert.creditHours === 'number' ? String(cert.creditHours) : '',
    );
    setVerificationUrl(cert.verificationUrl ?? '');
    setOptimizedDataUrl('');
    setExistingImageUrl(cert.imageUrl ?? '');
    setRemoveExistingImage(false);
    setOptimizationNote(null);
    setFormErrors({});
    setSubmitError(null);
    setSelectedCert(null);
    setIsModalOpen(true);
  };

  const processImageFile = async (file: File, openModalAfter = false) => {
    setSubmitError(null);
    setOptimizationNote(t.certificates.addModal.optimizing);

    try {
      const result = await optimizeImageFile(file, {
        maxDimension: 1600,
        quality: 0.86,
      });
      setOptimizedDataUrl(result.dataUrl);
      setRemoveExistingImage(false);
      setOptimizationNote(
        `${t.certificates.addModal.optimizedPrefix} ${formatFileSize(result.originalBytes)} ${t.common.optimizeArrow} ${formatFileSize(result.optimizedBytes)} (${result.width}×${result.height})`,
      );
      if (openModalAfter && !isModalOpen) {
        setEditingCert(null);
        setTitle('');
        setOrganization('');
        setDate('');
        setCategory(CERTIFICATE_CATEGORIES[0]);
        setCredentialId('');
        setCreditHours('');
        setVerificationUrl('');
        setExistingImageUrl('');
        setFormErrors({});
        setIsModalOpen(true);
      }
    } catch (error) {
      setOptimizedDataUrl('');
      setOptimizationNote(null);
      setSubmitError(
        language === 'en' && error instanceof Error
          ? error.message
          : t.certificates.addModal.optimizeError,
      );
      if (openModalAfter && !isModalOpen) {
        setIsModalOpen(true);
      }
    }
  };

  const handleModalImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    await processImageFile(file, false);
  };

  const handleCardSlotImageChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    await processImageFile(file, true);
  };

  const handleModalDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsModalDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      await processImageFile(file, false);
    }
  };

  const handleCardSlotDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsCardDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      await processImageFile(file, true);
    }
  };

  const handleFormSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const validation = validateCertificateInput(
      {
        title,
        organization,
        date,
        category,
        credentialId,
        creditHours,
        verificationUrl,
        imageUrl: optimizedDataUrl || existingImageUrl || undefined,
      },
      language,
    );

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors({});
    setSubmitting(true);

    const trimmedHours = creditHours.trim();
    const parsedHours = trimmedHours ? Number(trimmedHours) : undefined;
    const trimmedVerifyUrl = verificationUrl.trim();
    const safeVerifyUrl =
      trimmedVerifyUrl && sanitizeUrl(trimmedVerifyUrl) !== '#'
        ? sanitizeUrl(trimmedVerifyUrl)
        : undefined;

    let apiHandled = false;
    try {
      if (editingCert) {
        const response = await fetch(
          `/api/assets/certificate/${encodeURIComponent(editingCert.id)}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title,
              organization,
              date,
              category,
              credentialId: credentialId.trim() || undefined,
              creditHours: parsedHours,
              verificationUrl: safeVerifyUrl,
              dataUrl: optimizedDataUrl || undefined,
              removeImage: removeExistingImage && !optimizedDataUrl,
            }),
          },
        );

        const data = (await response.json()) as {
          ok?: boolean;
          certificate?: CertificateEntry;
          error?: string;
        };

        if (response.status >= 400 && response.status < 500) {
          apiHandled = true;
          setSubmitError(data.error ?? t.certificates.addModal.saveError);
          setSubmitting(false);
          return;
        }

        if (!response.ok || !data.ok || !data.certificate) {
          throw new Error(data.error ?? t.certificates.addModal.saveError);
        }

        onUpdateCertificate(data.certificate);
        apiHandled = true;
      } else {
        const response = await fetch('/api/assets/certificate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            organization,
            date,
            category,
            credentialId: credentialId.trim() || undefined,
            creditHours: parsedHours,
            verificationUrl: safeVerifyUrl,
            dataUrl: optimizedDataUrl || undefined,
          }),
        });

        const data = (await response.json()) as {
          ok?: boolean;
          certificate?: CertificateEntry;
          error?: string;
        };

        if (response.status >= 400 && response.status < 500) {
          apiHandled = true;
          setSubmitError(data.error ?? t.certificates.addModal.saveError);
          setSubmitting(false);
          return;
        }

        if (!response.ok || !data.ok || !data.certificate) {
          throw new Error(data.error ?? t.certificates.addModal.saveError);
        }

        onAddCertificate(data.certificate);
        apiHandled = true;
      }

      resetFormFields();
      setIsModalOpen(false);
    } catch {
      if (apiHandled) {
        return;
      }
      // Offline / client-only fallback when backend route is unreachable
      const fallbackImage = optimizedDataUrl
        ? optimizedDataUrl
        : removeExistingImage
          ? undefined
          : existingImageUrl || undefined;
      const trimmedTitle = title.trim().slice(0, 140);
      const fallbackEntry: CertificateEntry = {
        id: editingCert ? editingCert.id : `cert-${crypto.randomUUID()}`,
        title: trimmedTitle,
        organization: organization.trim().slice(0, 140),
        date: date.trim().slice(0, 40),
        category,
        specialty: editingCert?.specialty,
        track: getCertificateFilterGroup({
          category,
          title: trimmedTitle,
          specialty: editingCert?.specialty,
        }),
        credentialId: credentialId.trim() || undefined,
        creditHours: parsedHours,
        verificationUrl: safeVerifyUrl,
        imageUrl: fallbackImage,
        isPlaceholder: false,
      };

      if (editingCert) {
        onUpdateCertificate(fallbackEntry);
      } else {
        onAddCertificate(fallbackEntry);
      }
      resetFormFields();
      setIsModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRemove = async (id: string) => {
    try {
      await fetch(`/api/assets/certificate/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    } catch {
      // Still update local state so offline/client deletes behave consistently
    }
    onRemoveCertificate(id);
    setPendingDeleteId(null);
    if (selectedCert?.id === id) {
      setSelectedCert(null);
    }
  };

  const filteredCertificates = useMemo(
    () => filterCertificates(certificates, activeFilter),
    [certificates, activeFilter],
  );

  const filterCounts = useMemo(() => {
    const counts: Record<CertificateFilterGroup, number> = {
      All: certificates.length,
      'Networking & Security': 0,
      'Linux & SysAdmin': 0,
      'Training & Events': 0,
    };
    for (const cert of certificates) {
      const group = getCertificateFilterGroup(cert);
      counts[group] += 1;
    }
    return counts;
  }, [certificates]);

  const activePreviewUrl = optimizedDataUrl
    ? optimizedDataUrl
    : !removeExistingImage && existingImageUrl
      ? sanitizeUrl(existingImageUrl, true)
      : '';

  return (
    <section
      id="certificates"
      className={`relative border-b py-20 sm:py-24 lg:py-28 ${
        isLight
          ? 'border-slate-200/90 bg-[#F8FAFC]/80'
          : 'border-white/10 bg-[#050816]/50'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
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
                {t.certificates.kicker}
              </p>
            </div>
            <h2
              className={`font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.certificates.title}
            </h2>
            <p
              className={`mt-3 text-base leading-relaxed ${
                isLight ? 'text-[#334155]' : 'text-[#94A3B8]'
              }`}
            >
              {t.certificates.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openAddModal()}
            className="inline-flex min-h-[44px] shrink-0 self-start items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-[#F8FAFC] whitespace-nowrap shadow-[0_4px_14px_-4px_rgba(37,99,235,0.6)] transition-colors hover:bg-[#1D4ED8]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.certificates.addCertificate}</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label={t.certificates.filterAria}
          className={`mt-8 flex flex-wrap items-center gap-2 border-b pb-4 ${
            isLight ? 'border-slate-200' : 'border-white/10'
          }`}
        >
          {CERTIFICATE_FILTER_GROUPS.map((group) => {
            const isSelected = activeFilter === group;
            return (
              <button
                key={group}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(group)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? isLight
                      ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8] shadow-xs'
                      : 'border-[#22D3EE]/45 bg-[#2563EB]/25 text-[#F8FAFC] shadow-[0_0_20px_-8px_rgba(34,211,238,0.55)]'
                    : isLight
                      ? 'border-slate-200 bg-white text-[#475569] hover:border-slate-300 hover:text-[#0F172A]'
                      : 'border-white/10 bg-[#0E182C]/65 text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]'
                }`}
              >
                <span>{t.certificates.filterTabs[group]}</span>
                <span
                  className={`font-mono text-[11px] ${
                    isSelected
                      ? isLight
                        ? 'text-[#2563EB]'
                        : 'text-[#22D3EE]'
                      : isLight
                        ? 'text-[#64748B]'
                        : 'text-[#94A3B8]/80'
                  }`}
                >
                  {filterCounts[group]}
                </span>
              </button>
            );
          })}
        </div>

        {storageWarning && (
          <div
            role="status"
            className={`mt-4 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-xs ${
              isLight
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-amber-400/35 bg-amber-500/10 text-amber-200'
            }`}
          >
            <span>{storageWarning}</span>
            {onDismissStorageWarning && (
              <button
                type="button"
                onClick={onDismissStorageWarning}
                className={`font-semibold hover:underline ${
                  isLight ? 'text-amber-950' : 'text-amber-100'
                }`}
              >
                {t.common.close}
              </button>
            )}
          </div>
        )}

        {/* Certificates Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCertificates.map((cert, idx) => {
            const safeImage = cert.imageUrl
              ? sanitizeUrl(cert.imageUrl, true)
              : '#';
            const hasUploadedImage = Boolean(cert.imageUrl && safeImage !== '#');
            const safeVerifyUrl = cert.verificationUrl
              ? sanitizeUrl(cert.verificationUrl)
              : '#';
            const hasVerificationUrl =
              Boolean(cert.verificationUrl) && safeVerifyUrl !== '#';
            const displayCategory =
              t.certificates.categories[cert.category] ?? cert.category;
            const isConfirmingDelete = pendingDeleteId === cert.id;

            return (
              <motion.article
                key={cert.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.04, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="surface-card-interactive group flex flex-col overflow-hidden rounded-2xl"
              >
                {/* Landscape Preview Frame */}
                <button
                  type="button"
                  onClick={() => setSelectedCert(cert)}
                  aria-label={`${t.certificates.viewCertificate} ${cert.title}`}
                  className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b text-left focus-visible:outline-none focus-visible:ring-2 ${
                    isLight
                      ? 'border-slate-200 bg-slate-50 focus-visible:ring-[#2563EB]'
                      : 'border-white/10 bg-[#060A15] focus-visible:ring-[#22D3EE]'
                  }`}
                >
                  {hasUploadedImage ? (
                    <>
                      <img
                        src={safeImage}
                        alt={cert.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 flex items-end justify-end bg-gradient-to-t from-[#050816]/75 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-[#080D1A]/90 px-2.5 py-1 font-mono text-[11px] font-medium text-[#F8FAFC]">
                          <Eye className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
                          {t.certificates.viewCertificate}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="bg-infra-grid relative flex h-full w-full flex-col justify-between p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider ${
                            isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                          }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          VERIFIED CREDENTIAL
                        </span>
                        <span
                          className={`font-mono text-[11px] ${
                            isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {cert.date}
                        </span>
                      </div>
                      <div className="my-auto flex items-center gap-3.5 py-2">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                            isLight
                              ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                              : 'border-[#22D3EE]/30 bg-[#0E182C]/90 text-[#22D3EE]'
                          }`}
                        >
                          <Award className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`line-clamp-2 font-display text-sm font-semibold leading-snug ${
                              isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                            }`}
                          >
                            {cert.title}
                          </p>
                          <p
                            className={`mt-0.5 truncate text-xs ${
                              isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {cert.organization}
                          </p>
                        </div>
                      </div>
                      <div
                        className={`flex items-center justify-between gap-2 border-t pt-2.5 ${
                          isLight ? 'border-slate-200' : 'border-white/10'
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] ${
                            isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {t.certificates.noImageAttached}
                        </span>
                        <Eye
                          className={`h-3.5 w-3.5 opacity-75 transition-opacity group-hover:opacity-100 ${
                            isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  )}
                </button>

                {/* Card Details */}
                <div className="flex flex-1 flex-col p-6">
                  <p
                    className={`font-mono text-xs ${
                      isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                    }`}
                  >
                    {displayCategory} <span aria-hidden="true">·</span> {cert.date}
                  </p>
                  <h3
                    className={`font-display mt-2 text-lg font-semibold leading-snug ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {cert.title}
                  </h3>
                  <p
                    className={`mt-1.5 text-sm leading-relaxed ${
                      isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {cert.organization}
                  </p>

                  {(cert.credentialId || typeof cert.creditHours === 'number') && (
                    <dl
                      className={`mt-4 space-y-1.5 border-t pt-3 text-xs ${
                        isLight ? 'border-slate-200' : 'border-white/10'
                      }`}
                    >
                      {cert.credentialId && (
                        <div className="flex items-baseline justify-between gap-3">
                          <dt
                            className={`shrink-0 font-mono ${
                              isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {t.certificates.credentialIdLabel}
                          </dt>
                          <dd
                            title={cert.credentialId}
                            className={`truncate font-mono ${
                              isLight ? 'text-[#0F172A]' : 'text-[#E2E8F0]'
                            }`}
                          >
                            {cert.credentialId}
                          </dd>
                        </div>
                      )}
                      {typeof cert.creditHours === 'number' && (
                        <div className="flex items-baseline justify-between gap-3">
                          <dt
                            className={`shrink-0 font-mono ${
                              isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {t.certificates.creditHoursLabel}
                          </dt>
                          <dd
                            className={`font-mono ${
                              isLight ? 'text-[#0F172A]' : 'text-[#E2E8F0]'
                            }`}
                          >
                            {cert.creditHours} {t.certificates.creditHoursUnit}
                          </dd>
                        </div>
                      )}
                    </dl>
                  )}

                  {/* Card Footer Actions */}
                  <div className="mt-auto pt-5">
                    {isConfirmingDelete ? (
                      <div
                        className={`flex items-center justify-between gap-2 rounded-lg border p-2 ${
                          isLight
                            ? 'border-red-300 bg-red-50'
                            : 'border-red-400/35 bg-red-950/30'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleConfirmRemove(cert.id)}
                          className="min-h-[36px] flex-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
                        >
                          {t.certificates.confirmDeleteLabel}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                            isLight
                              ? 'border-slate-300 bg-white text-[#0F172A] hover:border-slate-400'
                              : 'border-white/15 bg-[#080D1A] text-[#E2E8F0] hover:border-white/30'
                          }`}
                        >
                          {t.certificates.cancelDeleteLabel}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCert(cert)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1D4ED8]"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.certificates.viewCertificate}</span>
                        </button>

                        {hasVerificationUrl && (
                          <a
                            href={safeVerifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                              isLight
                                ? 'border-[#0284C7]/40 bg-white text-[#0284C7] hover:border-[#0284C7] hover:bg-sky-50'
                                : 'border-[#22D3EE]/35 bg-[#080D1A] text-[#22D3EE] hover:border-[#22D3EE] hover:bg-[#22D3EE]/10'
                            }`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.certificates.verifyCredential}</span>
                          </a>
                        )}

                        <div className="ml-auto flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(cert)}
                            aria-label={`${t.certificates.editCertificateAriaPrefix} ${cert.title}`}
                            title={t.certificates.editCertificate}
                            className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border transition-colors ${
                              isLight
                                ? 'border-slate-200 bg-white text-[#475569] hover:border-[#2563EB] hover:text-[#0F172A]'
                                : 'border-white/10 bg-[#080D1A] text-[#94A3B8] hover:border-[#22D3EE]/60 hover:text-[#F8FAFC]'
                            }`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(cert.id)}
                            aria-label={`${t.certificates.removeCertificateAriaPrefix} ${cert.title}`}
                            className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border transition-colors ${
                              isLight
                                ? 'border-slate-200 bg-white text-[#475569] hover:border-red-400 hover:text-red-600'
                                : 'border-white/10 bg-[#080D1A] text-[#94A3B8] hover:border-red-400/50 hover:text-red-300'
                            }`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}

          {/* Interactive Drag-and-Drop / Upload Slot Card */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsCardDragActive(true);
            }}
            onDragLeave={() => setIsCardDragActive(false)}
            onDrop={handleCardSlotDrop}
            className={`flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center backdrop-blur-md transition-colors duration-150 ${
              isCardDragActive
                ? isLight
                  ? 'border-[#2563EB] bg-blue-50'
                  : 'border-[#22D3EE] bg-[#22D3EE]/10'
                : isLight
                  ? 'border-slate-300 bg-white/85 hover:border-[#2563EB]/60'
                  : 'border-blue-400/30 bg-[#0E182C]/55 hover:border-[#22D3EE]/55'
            }`}
          >
            <input
              ref={cardFileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleCardSlotImageChange}
              aria-label={t.certificates.uploadCertificate}
              className="sr-only"
            />
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                isLight
                  ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                  : 'border-[#22D3EE]/30 bg-[#080D1A] text-[#22D3EE]'
              }`}
            >
              <Upload className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3
              className={`font-display mt-4 text-base font-semibold ${
                isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
              }`}
            >
              {t.certificates.uploadSlotTitle}
            </h3>
            <p
              className={`mt-1.5 max-w-[240px] text-xs leading-relaxed ${
                isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
              }`}
            >
              {t.certificates.uploadSlotHint}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => cardFileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1D4ED8]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.certificates.uploadCertificate}</span>
              </button>
              <button
                type="button"
                onClick={() => openAddModal()}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                  isLight
                    ? 'border-slate-300 bg-white text-[#0F172A] hover:border-[#2563EB]'
                    : 'border-white/15 bg-[#080D1A] text-[#E2E8F0] hover:border-[#22D3EE]'
                }`}
              >
                <Plus
                  className={`h-3.5 w-3.5 ${
                    isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                  }`}
                  aria-hidden="true"
                />
                <span>{t.certificates.addCertificate}</span>
              </button>
            </div>
          </div>
        </div>

        {filteredCertificates.length === 0 && (
          <p
            className={`mt-6 text-center text-sm ${
              isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
            }`}
          >
            {t.certificates.emptyFilterMessage}
          </p>
        )}
      </div>

      {/* Add / Edit Certificate Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-cert-title"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${
            isLight ? 'bg-slate-900/55' : 'bg-[#080D1A]/85'
          }`}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className={`max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-6 shadow-2xl sm:p-8 ${
              isLight
                ? 'border-slate-200 bg-white text-[#0F172A]'
                : 'border-white/15 bg-[#101A2E]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-start justify-between gap-4 border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <div>
                <p
                  className={`font-mono text-xs ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                >
                  {editingCert
                    ? t.certificates.addModal.editKicker
                    : t.certificates.addModal.kicker}
                </p>
                <h3
                  id="add-cert-title"
                  className={`font-display mt-1 text-xl font-bold ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {editingCert
                    ? t.certificates.addModal.editTitle
                    : t.certificates.addModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label={t.certificates.addModal.closeAria}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                  isLight
                    ? 'border-slate-200 bg-slate-50 text-[#475569] hover:text-[#0F172A]'
                    : 'border-white/10 bg-[#080D1A] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cert-category"
                    className={`block text-xs font-medium ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.certificates.addModal.categoryLabel}
                  </label>
                  <select
                    id="cert-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as CertificateCategory)
                    }
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                      isLight
                        ? 'border-slate-300 bg-slate-50 text-[#0F172A]'
                        : 'border-white/15 bg-[#080D1A] text-[#F8FAFC]'
                    }`}
                  >
                    {CERTIFICATE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t.certificates.categories[cat] ?? cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cert-date"
                    className={`block text-xs font-medium ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.certificates.addModal.dateLabel}
                  </label>
                  <input
                    id="cert-date"
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder={t.certificates.addModal.datePlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                      isLight
                        ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                        : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                    }`}
                  />
                  {formErrors.date && (
                    <p
                      className={`mt-1 text-xs ${
                        isLight ? 'text-red-600' : 'text-red-400'
                      }`}
                    >
                      {formErrors.date}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cert-title"
                  className={`block text-xs font-medium ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.certificates.addModal.titleLabel}
                </label>
                <input
                  id="cert-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t.certificates.addModal.titlePlaceholder}
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                    isLight
                      ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                      : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                  }`}
                />
                {formErrors.title && (
                  <p
                    className={`mt-1 text-xs ${
                      isLight ? 'text-red-600' : 'text-red-400'
                    }`}
                  >
                    {formErrors.title}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="cert-org"
                  className={`block text-xs font-medium ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.certificates.addModal.orgLabel}
                </label>
                <input
                  id="cert-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder={t.certificates.addModal.orgPlaceholder}
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                    isLight
                      ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                      : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                  }`}
                />
                {formErrors.organization && (
                  <p
                    className={`mt-1 text-xs ${
                      isLight ? 'text-red-600' : 'text-red-400'
                    }`}
                  >
                    {formErrors.organization}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cert-credential-id"
                    className={`block text-xs font-medium ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.certificates.addModal.credentialIdLabel}
                  </label>
                  <input
                    id="cert-credential-id"
                    type="text"
                    value={credentialId}
                    onChange={(e) => setCredentialId(e.target.value)}
                    placeholder={t.certificates.addModal.credentialIdPlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 font-mono text-xs ${
                      isLight
                        ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                        : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                    }`}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cert-credit-hours"
                    className={`block text-xs font-medium ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {t.certificates.addModal.creditHoursLabel}
                  </label>
                  <input
                    id="cert-credit-hours"
                    type="number"
                    min="1"
                    max="2000"
                    value={creditHours}
                    onChange={(e) => setCreditHours(e.target.value)}
                    placeholder={t.certificates.addModal.creditHoursPlaceholder}
                    className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                      isLight
                        ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                        : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                    }`}
                  />
                  {formErrors.creditHours && (
                    <p
                      className={`mt-1 text-xs ${
                        isLight ? 'text-red-600' : 'text-red-400'
                      }`}
                    >
                      {formErrors.creditHours}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="cert-verification-url"
                  className={`block text-xs font-medium ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.certificates.addModal.verificationUrlLabel}
                </label>
                <input
                  id="cert-verification-url"
                  type="url"
                  value={verificationUrl}
                  onChange={(e) => setVerificationUrl(e.target.value)}
                  placeholder={t.certificates.addModal.verificationUrlPlaceholder}
                  className={`mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm ${
                    isLight
                      ? 'border-slate-300 bg-slate-50 text-[#0F172A] placeholder:text-slate-400'
                      : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] placeholder:text-[#94A3B8]/60'
                  }`}
                />
                {formErrors.verificationUrl && (
                  <p
                    className={`mt-1 text-xs ${
                      isLight ? 'text-red-600' : 'text-red-400'
                    }`}
                  >
                    {formErrors.verificationUrl}
                  </p>
                )}
              </div>

              {/* Drag-and-Drop Image Uploader with Live Preview */}
              <div>
                <label
                  htmlFor="cert-image"
                  className={`block text-xs font-medium ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {t.certificates.addModal.imageLabel}
                </label>

                <input
                  ref={modalFileInputRef}
                  id="cert-image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleModalImageChange}
                  className="sr-only"
                />

                {activePreviewUrl ? (
                  <div
                    className={`mt-2 overflow-hidden rounded-xl border ${
                      isLight
                        ? 'border-slate-200 bg-slate-50'
                        : 'border-white/15 bg-[#080D1A]'
                    }`}
                  >
                    <div
                      className={`flex aspect-[16/10] w-full items-center justify-center p-2 ${
                        isLight ? 'bg-slate-100' : 'bg-[#060A15]'
                      }`}
                    >
                      <img
                        src={activePreviewUrl}
                        alt={title || t.certificates.addModal.imageLabel}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2.5 ${
                        isLight ? 'border-slate-200' : 'border-white/10'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] ${
                          isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                        }`}
                      >
                        {optimizationNote ?? t.certificates.viewModal.issuedByPrefix}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => modalFileInputRef.current?.click()}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                            isLight
                              ? 'border-slate-300 bg-white text-[#0F172A] hover:border-[#2563EB]'
                              : 'border-white/15 bg-[#101A2E] text-[#F8FAFC] hover:border-[#22D3EE]'
                          }`}
                        >
                          {t.certificates.addModal.replaceImage}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOptimizedDataUrl('');
                            setExistingImageUrl('');
                            setRemoveExistingImage(true);
                            setOptimizationNote(null);
                          }}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                            isLight
                              ? 'border-red-300 bg-red-50 text-red-700 hover:border-red-400'
                              : 'border-red-400/30 bg-red-950/30 text-red-300 hover:border-red-400'
                          }`}
                        >
                          {t.certificates.addModal.removeImage}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => modalFileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        modalFileInputRef.current?.click();
                      }
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsModalDragActive(true);
                    }}
                    onDragLeave={() => setIsModalDragActive(false)}
                    onDrop={handleModalDrop}
                    className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
                      isModalDragActive
                        ? isLight
                          ? 'border-[#2563EB] bg-blue-50'
                          : 'border-[#22D3EE] bg-[#22D3EE]/10'
                        : isLight
                          ? 'border-slate-300 bg-slate-50 hover:border-[#2563EB]'
                          : 'border-white/20 bg-[#080D1A] hover:border-[#22D3EE]/60'
                    }`}
                  >
                    <Upload
                      className={`h-6 w-6 ${
                        isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                      }`}
                      aria-hidden="true"
                    />
                    <p
                      className={`mt-2.5 text-xs font-medium ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {t.certificates.addModal.dropzonePrompt}
                    </p>
                    <p
                      className={`mt-1 font-mono text-[11px] ${
                        isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {t.certificates.addModal.dropzoneHint}
                    </p>
                  </div>
                )}

                {optimizationNote && !activePreviewUrl && (
                  <p
                    className={`mt-1.5 font-mono text-[11px] ${
                      isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                    }`}
                  >
                    {optimizationNote}
                  </p>
                )}
              </div>

              {submitError && (
                <p
                  className={`text-xs ${
                    isLight ? 'text-red-600' : 'text-red-400'
                  }`}
                >
                  {submitError}
                </p>
              )}

              <div
                className={`flex justify-end gap-3 border-t pt-4 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={`min-h-[40px] rounded-lg border px-4 py-2 text-xs font-medium ${
                    isLight
                      ? 'border-slate-300 bg-white text-[#475569] hover:text-[#0F172A]'
                      : 'border-white/15 bg-[#080D1A] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {t.certificates.addModal.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[40px] rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {submitting
                    ? t.certificates.addModal.saving
                    : editingCert
                      ? t.certificates.addModal.saveChanges
                      : t.certificates.addModal.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-cert-title"
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm ${
            isLight ? 'bg-slate-900/55' : 'bg-[#080D1A]/85'
          }`}
          onClick={() => setSelectedCert(null)}
        >
          <div
            className={`max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border p-6 shadow-2xl sm:p-8 ${
              isLight
                ? 'border-slate-200 bg-white text-[#0F172A]'
                : 'border-white/15 bg-[#101A2E]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`flex items-start justify-between gap-4 border-b pb-4 ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <div>
                <p
                  className={`font-mono text-xs ${
                    isLight ? 'text-[#0284C7]' : 'text-[#22D3EE]'
                  }`}
                >
                  {t.certificates.categories[selectedCert.category] ??
                    selectedCert.category}{' '}
                  · {selectedCert.date}
                </p>
                <h3
                  id="view-cert-title"
                  className={`font-display mt-1 text-2xl font-bold ${
                    isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                  }`}
                >
                  {selectedCert.title}
                </h3>
                <p
                  className={`mt-1 text-sm ${
                    isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                  }`}
                >
                  {selectedCert.organization}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label={t.certificates.viewModal.closeAria}
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  isLight
                    ? 'border-slate-200 bg-slate-50 text-[#475569] hover:text-[#0F172A]'
                    : 'border-white/10 bg-[#080D1A] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div
              className={`mt-6 flex min-h-[280px] items-center justify-center overflow-hidden rounded-xl border ${
                isLight
                  ? 'border-slate-200 bg-slate-50'
                  : 'border-white/10 bg-[#060A15]'
              }`}
            >
              {selectedCert.imageUrl &&
              sanitizeUrl(selectedCert.imageUrl, true) !== '#' ? (
                <img
                  src={sanitizeUrl(selectedCert.imageUrl, true)}
                  alt={selectedCert.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[62vh] w-full object-contain p-2"
                />
              ) : (
                <div className="bg-infra-grid flex w-full flex-col items-center p-8 text-center sm:p-10">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                      isLight
                        ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                        : 'border-[#22D3EE]/35 bg-[#0E182C] text-[#22D3EE]'
                    }`}
                  >
                    <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p
                    className={`mt-4 font-display text-lg font-semibold ${
                      isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {selectedCert.title}
                  </p>
                  <p
                    className={`mt-1 text-sm ${
                      isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {t.certificates.viewModal.issuedByPrefix}{' '}
                    {selectedCert.organization} ({selectedCert.date})
                  </p>
                  <p
                    className={`mt-4 max-w-md text-xs ${
                      isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {t.certificates.viewModal.attachImageHint}
                  </p>
                </div>
              )}
            </div>

            {(selectedCert.credentialId ||
              typeof selectedCert.creditHours === 'number') && (
              <dl
                className={`mt-5 grid grid-cols-1 gap-3 border-t pt-4 text-xs sm:grid-cols-2 ${
                  isLight ? 'border-slate-200' : 'border-white/10'
                }`}
              >
                {selectedCert.credentialId && (
                  <div>
                    <dt
                      className={`font-mono ${
                        isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {t.certificates.credentialIdLabel}
                    </dt>
                    <dd
                      className={`mt-1 break-all font-mono ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {selectedCert.credentialId}
                    </dd>
                  </div>
                )}
                {typeof selectedCert.creditHours === 'number' && (
                  <div>
                    <dt
                      className={`font-mono ${
                        isLight ? 'text-[#475569]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {t.certificates.creditHoursLabel}
                    </dt>
                    <dd
                      className={`mt-1 font-mono ${
                        isLight ? 'text-[#0F172A]' : 'text-[#F8FAFC]'
                      }`}
                    >
                      {selectedCert.creditHours} {t.certificates.creditHoursUnit}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div
              className={`mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${
                isLight ? 'border-slate-200' : 'border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                {selectedCert.verificationUrl &&
                  sanitizeUrl(selectedCert.verificationUrl) !== '#' && (
                    <a
                      href={sanitizeUrl(selectedCert.verificationUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors hover:bg-[#1D4ED8]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.certificates.viewModal.verifyCredentialBtn}</span>
                    </a>
                  )}

                <button
                  type="button"
                  onClick={() => openEditModal(selectedCert)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
                    isLight
                      ? 'border-slate-300 bg-white text-[#0F172A] hover:border-[#2563EB]'
                      : 'border-white/15 bg-[#080D1A] text-[#F8FAFC] hover:border-[#22D3EE]'
                  }`}
                >
                  <Pencil
                    className={`h-3.5 w-3.5 ${
                      isLight ? 'text-[#2563EB]' : 'text-[#22D3EE]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{t.certificates.viewModal.editDetailsBtn}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className={`min-h-[40px] rounded-lg border px-4 py-2 text-xs font-medium ${
                  isLight
                    ? 'border-slate-300 bg-white text-[#475569] hover:text-[#0F172A]'
                    : 'border-white/15 bg-[#080D1A] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
