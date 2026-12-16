import type {
  AboutHighlight,
  CertificateCategory,
  CertificateEntry,
  CertificateFilterGroup,
  EducationItem,
  ExperienceItem,
  PersonalProfile,
  PortfolioProject,
  ProjectCategory,
  RoadmapStage,
  SkillCategory,
} from '../types/portfolio';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
] as const;

export const PERSONAL_PROFILE: PersonalProfile = {
  fullName: 'BUI LIN',
  brandInitials: 'BL',
  title: 'Future System Engineer | SNAC Student | IT Enthusiast',
  headline: 'Building Systems. Connecting Networks. Securing Technology.',
  motto: 'SMALL STEPS, BIG GOALS.',
  location: 'Cambodia',
  educationShort: 'Passerelles Numériques Cambodia (PNC)',
  major: 'System Network Administration & Cybersecurity (SNAC)',
  level: 'Level 2',
  careerMission:
    'My goal is to become a professional System Engineer who can design, implement, manage, troubleshoot, and secure reliable IT infrastructure.',
  heroIntro: "HELLO, I'M",
  heroSummary:
    'I am a passionate System Network Administration & Cybersecurity student at Passerelles Numériques Cambodia. I enjoy exploring technology, managing IT infrastructure, solving technical problems, and building reliable systems. My ambition is to become a professional System Engineer.',
  typingRoles: [
    'Future System Engineer',
    'SNAC Level 2 Student',
    'Linux & Windows Server Learner',
    'Network Infrastructure Enthusiast',
  ],
  portraitImage: '/src/assets/images/hero_tech_portrait_1797297784248.jpg',
  portraitAlt:
    'Editorial studio portrait placeholder of BUI LIN working at a dark workstation beside a server rack',
  interests: [
    'System Engineering',
    'System Administration',
    'Network Engineering',
    'Cybersecurity',
    'Linux Administration',
    'Windows Server Administration',
    'Cloud Infrastructure',
    'IT Infrastructure Management',
  ],
  githubUrl: 'https://github.com/builin-cmd',
  linkedinUrl: 'https://www.linkedin.com/in/bui-lin-snac/',
  facebookUrl: 'https://www.facebook.com/harsh.bui.2025',
  telegramUrl: 'https://t.me/linbuiSNAC',
  emailPlaceholder: 'your.email@example.com (Editable Placeholder)',
  phonePlaceholder: '+855 XX XXX XXX (Editable Placeholder)',
};

export const ABOUT_STORY = {
  heading: 'ABOUT ME',
  subtitle: 'Passionate About Technology. Focused on Building My Future.',
  paragraphs: [
    'My journey in information technology began with curiosity about how networks connect people and how servers keep essential applications running reliably. Today, I am a Level 2 student in System Network Administration & Cybersecurity (SNAC) at Passerelles Numériques Cambodia (PNC).',
    'Through hands-on labs and collaborative team projects at PNC, I have built practical foundations in Windows Server administration, Linux command-line operations, IPv4 subnetting, VLAN switching, and core cybersecurity hygiene. Working closely with teammates has also strengthened my technical documentation, clear communication, and methodical troubleshooting.',
    'Every lab configuration, network diagram, and server deployment brings me closer to my ambition: becoming a dependable System Engineer who can design, implement, secure, and maintain resilient IT infrastructure.',
  ],
};

export const ABOUT_HIGHLIGHTS: AboutHighlight[] = [
  {
    index: '01',
    title: 'Continuous Learning',
    description:
      'Always improving my technical knowledge and exploring new technologies.',
  },
  {
    index: '02',
    title: 'Problem Solving',
    description:
      'Troubleshooting technical problems methodically and finding practical solutions.',
  },
  {
    index: '03',
    title: 'Teamwork & Leadership',
    description:
      'Developing communication, collaboration, and leadership through group projects.',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'system-admin',
    title: 'System Administration',
    summary: 'Core directory services, policy control, and enterprise Windows server operations.',
    skills: [
      { name: 'Windows Server 2022', level: 'Practiced' },
      { name: 'Active Directory', level: 'Practiced' },
      { name: 'DNS', level: 'Practiced' },
      { name: 'DHCP', level: 'Practiced' },
      { name: 'Group Policy', level: 'Familiar' },
      { name: 'File and Permission Management', level: 'Practiced' },
    ],
  },
  {
    id: 'networking',
    title: 'Networking',
    summary: 'Structured IP addressing, segmented switching, and topology simulation.',
    skills: [
      { name: 'TCP/IP', level: 'Practiced' },
      { name: 'IPv4 Addressing', level: 'Practiced' },
      { name: 'Subnetting', level: 'Practiced' },
      { name: 'VLAN', level: 'Practiced' },
      { name: 'Routing and Switching', level: 'Familiar' },
      { name: 'Cisco Packet Tracer', level: 'Practiced' },
    ],
  },
  {
    id: 'linux',
    title: 'Linux Administration',
    summary: 'Command-line system operations, service hosting, and access governance.',
    skills: [
      { name: 'Ubuntu', level: 'Practiced' },
      { name: 'Debian', level: 'Familiar' },
      { name: 'Linux Commands', level: 'Practiced' },
      { name: 'Apache Web Server', level: 'Practiced' },
      { name: 'User and Permission Management', level: 'Practiced' },
      { name: 'Linux Troubleshooting', level: 'Learning' },
    ],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity',
    summary: 'Foundational traffic inspection, defensive hardening, and perimeter controls.',
    skills: [
      { name: 'Network Security Fundamentals', level: 'Learning' },
      { name: 'Wireshark', level: 'Familiar' },
      { name: 'System Hardening Fundamentals', level: 'Learning' },
      { name: 'Firewall Fundamentals', level: 'Learning' },
      { name: 'Security Monitoring', level: 'Learning' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & Technologies',
    summary: 'Virtual lab environments, version control, and relational data tooling.',
    skills: [
      { name: 'VirtualBox', level: 'Practiced' },
      { name: 'GNS3', level: 'Familiar' },
      { name: 'Git', level: 'Practiced' },
      { name: 'GitHub', level: 'Practiced' },
      { name: 'VS Code', level: 'Practiced' },
      { name: 'MariaDB', level: 'Familiar' },
      { name: 'MySQL', level: 'Familiar' },
    ],
  },
];

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Networking',
  'System Administration',
  'Linux',
  'Web Development',
];

export const PROJECTS: PortfolioProject[] = [
  {
    id: 'snac-group-3-network',
    number: '01',
    title: 'SNAC Group 3 — Network Infrastructure',
    category: 'Networking',
    shortDescription:
      'A practical team project focused on designing and implementing network infrastructure.',
    fullDescription:
      'Academic collaborative infrastructure project at Passerelles Numériques Cambodia where our team planned, segmented, and configured a multi-department network topology with clear addressing schemes and systematic connectivity testing.',
    highlights: [
      'Network infrastructure planning.',
      'VLAN implementation.',
      'IP addressing and subnetting.',
      'Router and switch configuration.',
      'Network troubleshooting.',
    ],
    technologies: ['Cisco Packet Tracer', 'TCP/IP', 'IPv4 Subnetting', 'VLAN', 'Routing & Switching'],
    role: 'Team Leader & System Administrator',
    statusNote: 'Academic Team Project (PNC SNAC Group 3)',
    thumbnail: '/src/assets/images/project_network_infra_1797297784336.jpg',
    thumbnailAlt: 'Enterprise network rack and structured cabling visual for SNAC Group 3 project',
    githubUrl: 'https://github.com/builin-cmd',
    isGithubPlaceholder: true,
  },
  {
    id: 'windows-server-2022',
    number: '02',
    title: 'Windows Server 2022 Administration',
    category: 'System Administration',
    shortDescription:
      'A practical server administration project involving Windows Server infrastructure.',
    fullDescription:
      'Hands-on server administration environment built in virtualized labs to practice centralized identity governance, domain naming resolution, policy enforcement, and structured shared storage permissions.',
    highlights: [
      'Active Directory Domain Services.',
      'DNS configuration.',
      'User and group management.',
      'Group Policy configuration.',
      'File sharing and permissions.',
      'Server administration.',
    ],
    technologies: ['Windows Server 2022', 'Active Directory', 'DNS', 'DHCP', 'Group Policy', 'VirtualBox'],
    role: 'System Administrator (Academic Lab)',
    statusNote: 'Academic Practical Project',
    thumbnail: '/src/assets/images/project_windows_server_1797297782853.jpg',
    thumbnailAlt: 'Enterprise server blade and directory infrastructure visual for Windows Server 2022 project',
    githubUrl: 'https://github.com/builin-cmd',
    isGithubPlaceholder: true,
  },
  {
    id: 'student-score-management',
    number: '03',
    title: 'Student Score Management System',
    category: 'Web Development',
    shortDescription: 'A web-based student score management application.',
    fullDescription:
      'Academic web application project combining frontend interface work, backend logic, relational database structuring, and deployment troubleshooting on a configured web server stack.',
    highlights: [
      'Frontend development.',
      'Backend development.',
      'Database management.',
      'Web server deployment.',
      'Application troubleshooting.',
    ],
    technologies: ['HTML/CSS/JS', 'MySQL / MariaDB', 'Apache Web Server', 'Git', 'VS Code'],
    role: 'Project Contributor & Deployment Support',
    statusNote: 'Academic Application Project',
    thumbnail: '/src/assets/images/project_score_system_1797297784492.jpg',
    thumbnailAlt: 'Dark-mode dashboard monitor visual for Student Score Management System',
    githubUrl: 'https://github.com/builin-cmd',
    isGithubPlaceholder: true,
  },
  {
    id: 'linux-server-admin',
    number: '04',
    title: 'Linux Server Administration',
    category: 'Linux',
    shortDescription:
      'A practical Linux server environment focused on administration and deployment.',
    fullDescription:
      'Practical Linux administration lab centered on Ubuntu Server installation, terminal-based user and permission control, Apache virtual host configuration, and log-driven service troubleshooting.',
    highlights: [
      'Ubuntu Server.',
      'Linux command-line administration.',
      'Apache configuration.',
      'Web server deployment.',
      'System troubleshooting.',
    ],
    technologies: ['Ubuntu Server', 'Debian', 'Apache Web Server', 'Linux CLI', 'VirtualBox'],
    role: 'Linux System Administrator (Academic Lab)',
    statusNote: 'Academic Practical Environment',
    thumbnail: '/src/assets/images/project_linux_server_1797297786040.jpg',
    thumbnailAlt: 'Dual-display Linux administration workstation visual',
    githubUrl: 'https://github.com/builin-cmd',
    isGithubPlaceholder: true,
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'snac-group-3-leader',
    role: 'Team Leader & System Administrator',
    organization: 'SNAC Group 3 — Passerelles Numériques Cambodia (PNC)',
    contextLabel: 'Academic Project Leadership',
    periodLabel: 'SNAC Level 2 Academic Track',
    summary:
      'Leading peer coordination and core server administration duties inside a multidisciplinary student infrastructure team.',
    responsibilities: [
      'Coordinating team activities.',
      'Managing assigned system administration tasks.',
      'Supporting Windows Server configuration.',
      'Working with Active Directory and DNS.',
      'Managing user accounts and permissions.',
      'Participating in troubleshooting.',
      'Collaborating with network and database administrators.',
    ],
  },
];

export const EDUCATION_DATA: EducationItem = {
  institution: 'Passerelles Numériques Cambodia (PNC)',
  program: 'System Network Administration & Cybersecurity (SNAC)',
  level: 'Level 2',
  location: 'Cambodia',
  overview:
    'Intensive technical training combining foundational computer systems, structured networking, server administration, and practical cybersecurity habits through project-based learning.',
  focusAreas: [
    'System Administration',
    'Network Infrastructure',
    'Cybersecurity Fundamentals',
    'Linux Administration',
    'Windows Server',
    'IT Support',
  ],
};

export const CERTIFICATE_CATEGORIES: CertificateCategory[] = [
  'Professional Certificate',
  'Networking & Security',
  'Linux & SysAdmin',
  'Training Certificate',
  'Workshop Participation',
  'Academic Achievement',
  'Technology Event',
];

export const CERTIFICATE_FILTER_GROUPS: CertificateFilterGroup[] = [
  'All',
  'Networking & Security',
  'Linux & SysAdmin',
  'Training & Events',
];

export const INITIAL_VERIFIED_CERTIFICATES: CertificateEntry[] = [
  {
    id: 'cert-ccna-intro-networks',
    title: 'CCNA: Introduction to Networks',
    organization:
      'Cisco Networking Academy (offered by Passerelles numériques Cambodia)',
    date: '06 Sep 2026',
    category: 'Professional Certificate',
    specialty: 'Networking',
    track: 'Networking & Security',
    credentialId: '98727287-80d3-40ec-a828-ce0e8f4a13f9',
  },
  {
    id: 'cert-intro-cybersecurity',
    title: 'Introduction to Cybersecurity',
    organization: 'Cisco Networking Academy',
    date: '22 Nov 2026',
    category: 'Professional Certificate',
    specialty: 'Cybersecurity',
    track: 'Networking & Security',
    credentialId: 'e65a0d88-6297-4e52-bc28-86fdc57d3b2c',
  },
  {
    id: 'cert-intro-modern-ai',
    title: 'Introduction to Modern AI',
    organization: 'Cisco Networking Academy',
    date: '26 Nov 2026',
    category: 'Training Certificate',
    specialty: 'Emerging Tech',
    track: 'Training & Events',
    credentialId: '303f2acd-e49f-4718-89bb-687b981c816c',
  },
  {
    id: 'cert-redhat-rh104',
    title:
      'Red Hat Training: Getting Started with Linux Fundamentals (RH104 - RHA) - Ver. 9.1',
    organization: 'Red Hat Training',
    date: 'September 29, 2026',
    category: 'Workshop Participation',
    specialty: 'Linux',
    track: 'Linux & SysAdmin',
    creditHours: 16,
    verificationUrl:
      'https://www.credly.com/badges/028ff715-b2b9-454f-a94f-93674952d5ce',
  },
  {
    id: 'cert-redhat-rh124',
    title: 'Red Hat System Administration I (RH124 - RHA) - Ver. 10',
    organization: 'Red Hat Training',
    date: 'November 16, 2026',
    category: 'Professional Certificate',
    specialty: 'Linux System Administration',
    track: 'Linux & SysAdmin',
    creditHours: 40,
    verificationUrl:
      'https://www.credly.com/badges/7aa0f1c0-2cb1-4582-9222-61a9f00bd736',
  },
];

export const CERTIFICATE_PLACEHOLDERS: CertificateEntry[] = [
  {
    id: 'placeholder-prof-1',
    title: 'Professional Certificate Slot',
    organization: 'Upload real credential when earned',
    date: 'Pending Upload',
    category: 'Professional Certificate',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-train-1',
    title: 'Training & Workshop Slot',
    organization: 'Add training or workshop participation',
    date: 'Pending Upload',
    category: 'Training Certificate',
    isPlaceholder: true,
  },
  {
    id: 'placeholder-acad-1',
    title: 'Academic Achievement & Event Slot',
    organization: 'Add PNC milestone or technology event',
    date: 'Pending Upload',
    category: 'Academic Achievement',
    isPlaceholder: true,
  },
];

export const CAREER_ROADMAP: RoadmapStage[] = [
  {
    stage: 'STAGE 01',
    title: 'Foundation',
    status: 'Core Base',
    summary: 'Establishing strong computing, networking, and multi-OS fundamentals.',
    milestones: [
      'Learn computer fundamentals.',
      'Master networking basics.',
      'Develop Linux and Windows skills.',
    ],
  },
  {
    stage: 'STAGE 02',
    title: 'System Administration',
    status: 'Current Focus',
    summary: 'Operating directory services, core network services, and Linux hosts.',
    milestones: [
      'Manage Windows Server.',
      'Understand Active Directory.',
      'Configure DNS and DHCP.',
      'Manage Linux servers.',
    ],
  },
  {
    stage: 'STAGE 03',
    title: 'Advanced Infrastructure',
    status: 'Next Milestone',
    summary: 'Scaling operations with virtualization, cloud platforms, and automation.',
    milestones: [
      'Virtualization.',
      'Cloud computing.',
      'Infrastructure automation.',
      'Advanced network security.',
    ],
  },
  {
    stage: 'STAGE 04',
    title: 'Professional Career',
    status: 'Target Goal',
    summary: 'Delivering resilient, secure, high-availability IT systems in industry.',
    milestones: [
      'Become a professional System Engineer.',
      'Design and maintain reliable IT infrastructure.',
      'Improve system security and performance.',
    ],
  },
];
