import { getProjectPath } from '../../lib/locales';

export const caseStudySlugs = [
  'vision-vpn',
  'range-rover-hmi',
  'zoe-admin',
  'shopify-theme',
  'get-content',
] as const;

export type CaseStudySlug = (typeof caseStudySlugs)[number];

export const portfolioPagePaths = [
  '/',
  ...caseStudySlugs.map(getProjectPath),
] as const;
