import type {
  CertificateCategory,
  CertificateFilterGroup,
  ProjectCategory,
  SkillLevel,
} from '../types/portfolio';

export type LanguageCode = 'en' | 'km';

export type NavSectionId =
  | 'home'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'certificates'
  | 'contact';

export interface PortfolioTranslations {
  code: LanguageCode;
  meta: {
    pageTitle: string;
  };
  common: {
    skipToContent: string;
    current: string;
    close: string;
    cancel: string;
    optimizeArrow: string;
  };
  nav: {
    homeAria: string;
    primaryNavAria: string;
    mobileNavAria: string;
    footerNavAria: string;
    openMenuAria: string;
    closeMenuAria: string;
    downloadCv: string;
    downloadMyCv: string;
    languageSwitcherAria: string;
    theme: {
      switcherAria: string;
      nightLabel: string;
      lightLabel: string;
      nightTooltip: string;
      lightTooltip: string;
    };
    items: Record<NavSectionId, string>;
  };
  hero: {
    intro: string;
    headline: string;
    summary: string;
    typingRoles: string[];
    exploreProjects: string;
    downloadCv: string;
    contactMe: string;
    github: string;
    linkedin: string;
    facebook: string;
    telegram: string;
    githubAria: string;
    linkedinAria: string;
    facebookAria: string;
    telegramAria: string;
    location: string;
    portraitPlaceholderAlt: string;
    portraitPersonalAlt: string;
    portraitPersonalLabel: string;
    portraitPlaceholderLabel: string;
    educationShort: string;
    major: string;
    level: string;
    uploadPortrait: string;
    changePortrait: string;
    resetPortraitAria: string;
    resetPortraitTitle: string;
    uploadPortraitAria: string;
    optimizing: string;
    portraitOptimizedPrefix: string;
    portraitUploadError: string;
    portraitResetError: string;
    scrollToExplore: string;
    scrollToAboutAria: string;
    identityStrip: Array<{
      index: string;
      label: string;
      value: string;
      highlight?: boolean;
    }>;
  };
  about: {
    kicker: string;
    title: string;
    paragraphs: string[];
    careerMissionLabel: string;
    careerMission: string;
    interestsLabel: string;
    interests: string[];
    highlights: Array<{
      index: string;
      title: string;
      description: string;
    }>;
  };
  skills: {
    kicker: string;
    title: string;
    subtitle: string;
    filterAria: string;
    allLevels: string;
    levels: Record<SkillLevel, string>;
    skillSingular: string;
    skillPlural: string;
    emptyPrefix: string;
    emptySuffix: string;
    categories: Record<
      'system-admin' | 'networking' | 'linux' | 'cybersecurity' | 'tools',
      {
        title: string;
        summary: string;
        skillLabels: Record<string, string>;
      }
    >;
  };
  projects: {
    kicker: string;
    title: string;
    subtitle: string;
    filterAria: string;
    categories: Record<ProjectCategory, string>;
    realScreenshotSingular: string;
    realScreenshotPlural: string;
    viewDetails: string;
    githubPlaceholder: string;
    github: string;
    items: Record<
      | 'snac-group-3-network'
      | 'windows-server-2022'
      | 'student-score-management'
      | 'linux-server-admin',
      {
        title: string;
        role: string;
        statusNote: string;
        shortDescription: string;
        fullDescription: string;
        highlights: string[];
        thumbnailAlt: string;
      }
    >;
    modal: {
      projectPrefix: string;
      closeAriaPrefix: string;
      screenshotsTitle: string;
      screenshotsHint: string;
      captionPlaceholder: string;
      captionAria: string;
      uploadScreenshotAria: string;
      uploadScreenshot: string;
      optimizing: string;
      screenshotOptimizedPrefix: string;
      screenshotUploadError: string;
      screenshotRemoveError: string;
      removeScreenshotAriaPrefix: string;
      myRole: string;
      projectContext: string;
      overview: string;
      keyHighlights: string;
      technologiesUsed: string;
      githubProfilePlaceholder: string;
      githubRepoLink: string;
    };
  };
  experience: {
    kicker: string;
    title: string;
    subtitle: string;
    responsibilitiesHeading: string;
    items: Record<
      'snac-group-3-leader',
      {
        contextLabel: string;
        periodLabel: string;
        role: string;
        organization: string;
        summary: string;
        responsibilities: string[];
      }
    >;
  };
  education: {
    kicker: string;
    title: string;
    level: string;
    location: string;
    institution: string;
    program: string;
    overview: string;
    focusAreasHeading: string;
    focusAreas: string[];
  };
  certificates: {
    kicker: string;
    title: string;
    subtitle: string;
    addCertificate: string;
    filterAria: string;
    filterTabs: Record<CertificateFilterGroup, string>;
    emptyFilterMessage: string;
    emptyUploadLabel: string;
    noImageAttached: string;
    uploadSlotTitle: string;
    uploadSlotHint: string;
    uploadCertificate: string;
    attachScan: string;
    viewCertificate: string;
    verifyCredential: string;
    editCertificate: string;
    editCertificateAriaPrefix: string;
    removeCertificateAriaPrefix: string;
    confirmDeleteLabel: string;
    cancelDeleteLabel: string;
    credentialIdLabel: string;
    creditHoursLabel: string;
    creditHoursUnit: string;
    quotaError: string;
    categories: Record<CertificateCategory, string>;
    placeholders: Array<{
      id: string;
      title: string;
      organization: string;
      date: string;
      category: CertificateCategory;
    }>;
    addModal: {
      kicker: string;
      editKicker: string;
      title: string;
      editTitle: string;
      closeAria: string;
      categoryLabel: string;
      titleLabel: string;
      titlePlaceholder: string;
      orgLabel: string;
      orgPlaceholder: string;
      dateLabel: string;
      datePlaceholder: string;
      credentialIdLabel: string;
      credentialIdPlaceholder: string;
      creditHoursLabel: string;
      creditHoursPlaceholder: string;
      verificationUrlLabel: string;
      verificationUrlPlaceholder: string;
      imageLabel: string;
      dropzonePrompt: string;
      dropzoneHint: string;
      replaceImage: string;
      removeImage: string;
      optimizing: string;
      optimizedPrefix: string;
      cancel: string;
      save: string;
      saveChanges: string;
      saving: string;
      saveError: string;
      optimizeError: string;
    };
    viewModal: {
      closeAria: string;
      issuedByPrefix: string;
      verifyCredentialBtn: string;
      editDetailsBtn: string;
      attachImageHint: string;
    };
  };
  roadmap: {
    kicker: string;
    title: string;
    subtitle: string;
    progressionAria: string;
    inspectingLabel: string;
    inspectStageLabel: string;
    activeStageLabel: string;
    stageOfLabel: string;
    milestoneSingular: string;
    milestonePlural: string;
    previousStageAria: string;
    nextStageAria: string;
    stages: Array<{
      stage: string;
      status: string;
      title: string;
      summary: string;
      milestones: string[];
    }>;
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    infoTitle: string;
    editPlaceholders: string;
    cancelEdit: string;
    emailAddressLabel: string;
    saveInfo: string;
    locationLabel: string;
    githubLabel: string;
    emailLabel: string;
    linkedinLabel: string;
    facebookLabel: string;
    telegramLabel: string;
    socialProfilesTitle: string;
    githubAria: string;
    linkedinAria: string;
    facebookAria: string;
    telegramAria: string;
    locationValue: string;
    placeholderEmailDisplay: string;
    form: {
      fullNameLabel: string;
      fullNamePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      helperNote: string;
      sendMessage: string;
      sending: string;
      referenceIdLabel: string;
      successMessage: string;
      errorFallback: string;
      networkError: string;
    };
  };
  validation: {
    contact: {
      fullNameMin: string;
      fullNameMax: string;
      emailRequired: string;
      emailInvalid: string;
      subjectMin: string;
      subjectMax: string;
      messageMin: string;
      messageMax: string;
    };
    certificate: {
      titleMin: string;
      organizationMin: string;
      dateMin: string;
      creditHoursInvalid: string;
      verificationUrlInvalid: string;
    };
  };
  cv: {
    kicker: string;
    profileTitle: string;
    closeAria: string;
    educationHeading: string;
    experienceHeading: string;
    focusAreasHeading: string;
    noticeTitle: string;
    noticeBodyBeforePath: string;
    noticeBodyAfterPath: string;
    printBtn: string;
    downloadTxtBtn: string;
    downloadFilename: string;
    doc: {
      location: string;
      github: string;
      email: string;
      linkedin: string;
      facebook: string;
      telegram: string;
      careerMission: string;
      motto: string;
      education: string;
      focusAreas: string;
      experience: string;
      technicalSkills: string;
      featuredProjects: string;
      role: string;
      summary: string;
      technologies: string;
      coreStrengths: string;
    };
  };
  footer: {
    motto: string;
    githubLabel: string;
    linkedinLabel: string;
    facebookLabel: string;
    telegramLabel: string;
    githubAria: string;
    linkedinAria: string;
    facebookAria: string;
    telegramAria: string;
    rightsReserved: string;
    educationShort: string;
  };
}
