export type SectionKey =
  | "about"
  | "skills"
  | "projects"
  | "experience"
  | "certifications"
  | "resume"
  | "blog"
  | "contact";

export interface HeroData {
  monogram: string;
  name: string;
  fullLegalName: string;
  headline: string;
  highlightedWords: string[];
  roleLine: string;
  introduction: string;
  location: string;
  availabilityText: string;
  placementHighlight: string;
  showPlacementHighlight: boolean;
  profileImageUrl: string;
  profileImageAlt: string;
}

export interface AboutData {
  sectionLabel: string;
  title: string;
  paragraphs: string[];
  problemSolvingApproach: string;
  careerGoals: string;
  photoUrl: string;
  photoAlt: string;
  profilePanel: {
    degree: string;
    institution: string;
    graduationYear: string;
    cgpa: string;
    focusAreas: string[];
    currentStatus: string;
  };
}

export interface SkillCategory {
  id: string;
  name: string;
  icon: "code" | "globe" | "brain" | "shield" | "wrench" | "cpu";
  items: string[];
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  category: "Cybersecurity" | "AI / ML" | "Web / Full Stack";
  shortDescription: string;
  problemStatement: string;
  keyFeatures: string[];
  contribution: string;
  architectureSummary: string;
  workflowSteps: string[];
  techStack: string[];
  thumbnailUrl: string;
  screenshots: { url: string; caption: string; alt: string }[];
  githubUrl: string;
  liveDemoUrl: string;
  featured: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  type: "Internship" | "Placement" | "Training";
  description: string;
  highlights: string[];
  certificateUrl?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  scoreLabel: string;
  scoreValue: string;
  notes?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialId: string;
  verifyUrl: string;
  imageUrl: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  eventOrIssuer: string;
  date: string;
  description: string;
  certificateUrl?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  publishedAt: string;
  readTime: string;
  published: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: "Resume" | "Internship Certificate" | "Project Documentation" | "Award";
  fileUrl: string;
  updatedAt: string;
  fileType: string;
}

export interface ContactData {
  email: string;
  phone: string;
  whatsappNumber?: string;
  whatsappMessage?: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  leetcodeUrl: string;
  recruiterNote: string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  category:
    | "hero"
    | "about"
    | "project"
    | "internship"
    | "certification"
    | "achievement"
    | "resume"
    | "document"
    | "general";
  caption: string;
  alt: string;
  source: "upload" | "google-drive" | "initial";
  uploadedAt: string;
}

export interface FeatureToggles {
  enableThemeToggle: boolean;
  enableBlog: boolean;
  enableResumePreview: boolean;
  enableQrCode: boolean;
  enablePrintView: boolean;
  enableGithubRepos: boolean;
  enableAnalytics: boolean;
  enableCustomCursor: boolean;
  customDomain: string;
}

export interface PortfolioContent {
  hero: HeroData;
  about: AboutData;
  skills: SkillCategory[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  blogPosts: BlogPost[];
  resume: {
    fileUrl: string;
    fileName: string;
    lastUpdated: string;
  };
  documents: DocumentItem[];
  contact: ContactData;
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
  features: FeatureToggles;
  seo: {
    siteTitle: string;
    siteDescription: string;
    ogTitle: string;
    ogDescription: string;
  };
}

export interface VersionSnapshot {
  id: string;
  createdAt: string;
  label: string;
  content: PortfolioContent;
}

export interface PortfolioStore {
  published: PortfolioContent;
  draft: PortfolioContent;
  versions: VersionSnapshot[];
  mediaLibrary: MediaAsset[];
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AnalyticsStore {
  totalViews: number;
  resumeDownloads: number;
  projectClicks: Record<string, number>;
  dailyViews: Record<string, number>;
}
