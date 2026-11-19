import type { Locale } from '../lib/locales';

export type SkillCategoryId =
  'frontend' | 'backend' | 'tooling' | 'design' | 'testing';

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: 'source' | 'demo';
}

export interface ProjectCover extends ProjectImage {
  title: string;
  summary: string;
  summaryLink?: Pick<ProjectLink, 'label' | 'href'>;
  links: readonly ProjectLink[];
}

export interface ProjectCoverAutoplay {
  delay: number;
  disableOnInteraction?: boolean;
  pauseOnMouseEnter?: boolean;
}

export interface ProjectContactCardContent {
  eyebrow: string;
  title: string;
  summary: string;
  tags: readonly string[];
  linkLabel: string;
}

export interface ProjectOverview {
  title: string;
  accent: string;
}

export interface ProjectResult {
  value: string;
  label: string;
  kind: 'target' | 'measured';
}

export interface ProjectCaseStudy {
  overview: ProjectOverview;
  outcome: string;
  gallery: readonly [ProjectImage, ...ProjectImage[]];
  results: readonly [
    ProjectResult,
    ProjectResult,
    ProjectResult,
    ProjectResult,
  ];
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  summary: string;
  role: string;
  period: string;
  cover: readonly [ProjectCover, ...ProjectCover[]];
  coverAutoplay?: ProjectCoverAutoplay;
  skillIds: readonly string[];
  tagSkillIds?: readonly string[];
  order: number;
  presentation?: { showInGrid?: boolean };
  caseStudy: ProjectCaseStudy;
  sample: boolean;
}

export interface Skill {
  id: string;
  name: string;
  categoryId: SkillCategoryId;
}

export type ContactLinkKind = 'telegram' | 'email' | 'whatsapp' | 'discord';

export interface ContactLink {
  label: string;
  value: string;
  href: string;
  kind: ContactLinkKind;
}

export interface SiteConfig {
  name: string;
  showCvButton: boolean;
  cvUrls?: Readonly<Record<Locale, string>>;
  contactLinks: readonly ContactLink[];
}
