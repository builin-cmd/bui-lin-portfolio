export type SkillLevel = 'Learning' | 'Practiced' | 'Familiar';

export type ProjectCategory =
  | 'All'
  | 'Networking'
  | 'System Administration'
  | 'Linux'
  | 'Web Development';

export type CertificateCategory =
  | 'Professional Certificate'
  | 'Networking & Security'
  | 'Linux & SysAdmin'
  | 'Training Certificate'
  | 'Workshop Participation'
  | 'Academic Achievement'
  | 'Technology Event';

export type CertificateFilterGroup =
  | 'All'
  | 'Networking & Security'
  | 'Linux & SysAdmin'
  | 'Training & Events';

export interface PersonalProfile {
  fullName: string;
  brandInitials: string;
  title: string;
  headline: string;
  motto: string;
  location: string;
  educationShort: string;
  major: string;
  level: string;
  careerMission: string;
  heroIntro: string;
  heroSummary: string;
  typingRoles: string[];
  portraitImage: string;
  portraitAlt: string;
  interests: string[];
  githubUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  telegramUrl: string;
  emailPlaceholder: string;
  phonePlaceholder: string;
}

export interface AboutHighlight {
  index: string;
  title: string;
  description: string;
}

export interface SkillItem {
  name: string;
  level: SkillLevel;
}

export interface SkillCategory {
  id: string;
  title: string;
  summary: string;
  skills: SkillItem[];
}

export interface PortfolioProject {
  id: string;
  number: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  technologies: string[];
  role: string;
  statusNote: string;
  thumbnail: string;
  thumbnailAlt: string;
  githubUrl: string;
  isGithubPlaceholder: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  contextLabel: string;
  periodLabel: string;
  summary: string;
  responsibilities: string[];
}

export interface EducationItem {
  institution: string;
  program: string;
  level: string;
  location: string;
  focusAreas: string[];
  overview: string;
}

export interface CertificateEntry {
  id: string;
  title: string;
  organization: string;
  date: string;
  category: CertificateCategory;
  specialty?: string;
  track?: Exclude<CertificateFilterGroup, 'All'>;
  credentialId?: string;
  creditHours?: number;
  verificationUrl?: string;
  imageUrl?: string;
  isPlaceholder?: boolean;
}

export interface RoadmapStage {
  stage: string;
  title: string;
  status: string;
  summary: string;
  milestones: string[];
}

export interface ContactFormInput {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

export interface ProjectScreenshot {
  id: string;
  url: string;
  caption: string;
  uploadedAt: string;
}

export interface PortfolioAssetsState {
  portraitUrl: string | null;
  projectScreenshots: Record<string, ProjectScreenshot[]>;
  certificates: CertificateEntry[];
  certificatesInitialized?: boolean;
}

