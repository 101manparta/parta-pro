export type CrtTheme = 'amber' | 'green' | 'cyan' | 'mono';

export type PortraitMode = 'binary' | 'ascii' | 'hybrid' | 'split';

export type PortfolioSection =
  | 'portrait'
  | 'projects'
  | 'gallery'
  | 'skills'
  | 'experience'
  | 'config';

export type Language = 'en' | 'id';

export interface ProjectEngineeringSpec {
  backend: string;
  database: string;
  cache: string;
  logic: string;
  security: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  projectType?: 'research' | 'fullstack';
  title: string;
  year: string;
  category: string;
  role: string;
  awardEn?: string;
  awardId?: string;
  summaryEn: string;
  summaryId: string;
  impactEn: string;
  impactId: string;
  stack: string[];
  asciiDiagram: string[];
  engineeringSpec?: ProjectEngineeringSpec;
  pdfUrl?: string;
  pressUrl?: string;
  repoUrl?: string;
  liveUrl?: string;
}

export interface PressItem {
  id: string;
  source: string;
  date: string;
  titleEn: string;
  titleId: string;
  summaryEn: string;
  summaryId: string;
  url: string;
  badge: string;
}

export interface GalleryItem {
  id: string;
  mediaType?: 'image' | 'video';
  titleEn: string;
  titleId: string;
  captionEn: string;
  captionId: string;
  date: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface SkillGroup {
  group: string;
  items: {
    name: string;
    level: number; // 1 to 10
    years: string;
  }[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  highlightsEn: string[];
  highlightsId: string[];
}

export interface ProfileData {
  name: string;
  handle: string;
  domain: string;
  roleEn: string;
  roleId: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  bannerTitleEn: string;
  bannerTitleId: string;
  bannerBodyEn: string;
  bannerBodyId: string;
  bioQuoteEn: string;
  bioQuoteId: string;
  photoUrl: string;
  cvPdfUrl?: string;
  cvUpdatedAt?: string;
}

export interface PortfolioPayload {
  profile: ProfileData;
  projects: ProjectItem[];
  gallery: GalleryItem[];
  press: PressItem[];
  skills: SkillGroup[];
  experiences: ExperienceItem[];
  syncedBuiltInIds?: string[];
}

export interface AsciiCell {
  char: string;
  intensity: number; // 0..1
  isForeground: boolean;
  isEdge: boolean;
}

export interface AsciiGrid {
  cols: number;
  rows: number;
  cells: AsciiCell[];
}
