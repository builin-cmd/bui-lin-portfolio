import { getTranslations } from '../i18n';
import type { LanguageCode } from '../i18n/types';
import type {
  AboutHighlight,
  CertificateCategory,
  CertificateEntry,
  CertificateFilterGroup,
  ContactFormInput,
  EducationItem,
  ExperienceItem,
  PersonalProfile,
  PortfolioProject,
  ProjectCategory,
  SkillCategory,
} from '../types/portfolio';

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface CertificateFormInput {
  title: string;
  organization: string;
  date: string;
  category: CertificateCategory;
  credentialId?: string;
  creditHours?: string;
  verificationUrl?: string;
  imageUrl?: string;
}

export interface CertificateValidationResult {
  valid: boolean;
  errors: Partial<
    Record<
      'title' | 'organization' | 'date' | 'creditHours' | 'verificationUrl',
      string
    >
  >;
}

export function filterProjects(
  projects: PortfolioProject[],
  category: ProjectCategory,
): PortfolioProject[] {
  if (category === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === category);
}

export function validateContactForm(
  input: ContactFormInput,
  lang: LanguageCode = 'en',
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const msg = getTranslations(lang).validation.contact;

  const fullName = input.fullName.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (fullName.length < 2) {
    errors.fullName = msg.fullNameMin;
  } else if (fullName.length > 120) {
    errors.fullName = msg.fullNameMax;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = msg.emailRequired;
  } else if (!emailPattern.test(email) || email.length > 160) {
    errors.email = msg.emailInvalid;
  }

  if (subject.length < 3) {
    errors.subject = msg.subjectMin;
  } else if (subject.length > 160) {
    errors.subject = msg.subjectMax;
  }

  if (message.length < 10) {
    errors.message = msg.messageMin;
  } else if (message.length > 2000) {
    errors.message = msg.messageMax;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getCertificateFilterGroup(
  cert: Pick<CertificateEntry, 'category' | 'track' | 'title' | 'specialty'>,
): Exclude<CertificateFilterGroup, 'All'> {
  if (cert.track) {
    return cert.track;
  }
  if (cert.category === 'Networking & Security') {
    return 'Networking & Security';
  }
  if (cert.category === 'Linux & SysAdmin') {
    return 'Linux & SysAdmin';
  }
  const text = `${cert.title} ${cert.specialty ?? ''}`.toLowerCase();
  if (
    text.includes('ccna') ||
    text.includes('network') ||
    text.includes('cyber') ||
    text.includes('security')
  ) {
    return 'Networking & Security';
  }
  if (
    text.includes('linux') ||
    text.includes('red hat') ||
    text.includes('rh104') ||
    text.includes('rh124') ||
    text.includes('windows server') ||
    text.includes('sysadmin') ||
    text.includes('system administration')
  ) {
    return 'Linux & SysAdmin';
  }
  return 'Training & Events';
}

export function filterCertificates(
  certificates: CertificateEntry[],
  group: CertificateFilterGroup,
): CertificateEntry[] {
  if (group === 'All') {
    return certificates;
  }
  return certificates.filter((cert) => getCertificateFilterGroup(cert) === group);
}

export function validateCertificateInput(
  input: CertificateFormInput,
  lang: LanguageCode = 'en',
): CertificateValidationResult {
  const errors: CertificateValidationResult['errors'] = {};
  const msg = getTranslations(lang).validation.certificate;

  if (input.title.trim().length < 2) {
    errors.title = msg.titleMin;
  }
  if (input.organization.trim().length < 2) {
    errors.organization = msg.organizationMin;
  }
  if (input.date.trim().length < 2) {
    errors.date = msg.dateMin;
  }

  const rawHours = input.creditHours?.trim() ?? '';
  if (rawHours) {
    const parsedHours = Number(rawHours);
    if (!Number.isFinite(parsedHours) || parsedHours <= 0 || parsedHours > 2000) {
      errors.creditHours = msg.creditHoursInvalid;
    }
  }

  const rawVerification = input.verificationUrl?.trim() ?? '';
  if (rawVerification) {
    try {
      const parsed = new URL(rawVerification);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.verificationUrl = msg.verificationUrlInvalid;
      }
    } catch {
      errors.verificationUrl = msg.verificationUrlInvalid;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeUrl(url: string, allowImageDataUrl = false): string {
  const trimmed = url.trim();
  if (!trimmed) {
    return '#';
  }
  if (allowImageDataUrl && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

export function generateCvDocumentText(params: {
  profile: PersonalProfile;
  highlights: AboutHighlight[];
  skills: SkillCategory[];
  projects: PortfolioProject[];
  experience: ExperienceItem[];
  education: EducationItem;
  lang?: LanguageCode;
}): string {
  const {
    profile,
    highlights,
    skills,
    projects,
    experience,
    education,
    lang = 'en',
  } = params;
  const t = getTranslations(lang);
  const labels = t.cv.doc;

  const localizedHighlights = t.about.highlights;
  const localizedEducation = t.education;
  const localizedExperience = t.experience.items['snac-group-3-leader'];

  const lines: string[] = [
    '============================================================',
    `${profile.fullName}`,
    `${lang === 'km' ? t.cv.profileTitle : profile.title}`,
    `${labels.location}: ${lang === 'km' ? localizedEducation.location : profile.location}`,
    `${labels.github}: ${profile.githubUrl}`,
    `${labels.linkedin}: ${profile.linkedinUrl}`,
    `${labels.facebook}: ${profile.facebookUrl}`,
    `${labels.telegram}: ${profile.telegramUrl}`,
    `${labels.email}: ${lang === 'km' ? t.contact.placeholderEmailDisplay : profile.emailPlaceholder}`,
    '============================================================',
    '',
    labels.careerMission,
    t.about.careerMission,
    `${labels.motto}: "${lang === 'km' ? t.footer.motto : profile.motto}"`,
    '',
    labels.education,
    `${localizedEducation.institution || education.institution}`,
    `${localizedEducation.program} — ${localizedEducation.level}`,
    `${labels.focusAreas}: ${localizedEducation.focusAreas.join(', ')}`,
    '',
    labels.experience,
    ...experience.flatMap((exp) => {
      const expCopy =
        exp.id === 'snac-group-3-leader' ? localizedExperience : exp;
      return [
        `${expCopy.role} | ${expCopy.organization} (${expCopy.contextLabel})`,
        ...expCopy.responsibilities.map((item) => `  - ${item}`),
      ];
    }),
    '',
    labels.technicalSkills,
    ...skills.flatMap((cat) => {
      const catId = cat.id as keyof typeof t.skills.categories;
      const catCopy = t.skills.categories[catId];
      return [
        `${(catCopy?.title ?? cat.title).toUpperCase()}:`,
        ...cat.skills.map(
          (skill) =>
            `  - ${catCopy?.skillLabels[skill.name] ?? skill.name} (${t.skills.levels[skill.level]})`,
        ),
      ];
    }),
    '',
    labels.featuredProjects,
    ...projects.flatMap((project) => {
      const projId = project.id as keyof typeof t.projects.items;
      const projCopy = t.projects.items[projId];
      return [
        `${project.number}. ${projCopy?.title ?? project.title} [${t.projects.categories[project.category]}]`,
        `   ${labels.role}: ${projCopy?.role ?? project.role}`,
        `   ${labels.summary}: ${projCopy?.shortDescription ?? project.shortDescription}`,
        `   ${labels.technologies}: ${project.technologies.join(', ')}`,
        ...(projCopy?.highlights ?? project.highlights).map((h) => `   * ${h}`),
        '',
      ];
    }),
    labels.coreStrengths,
    ...(localizedHighlights.length > 0 ? localizedHighlights : highlights).map(
      (h) => `${h.index} — ${h.title}: ${h.description}`,
    ),
  ];

  return lines.join('\n');
}
