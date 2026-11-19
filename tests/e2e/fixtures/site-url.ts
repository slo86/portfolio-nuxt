import { resolveSiteUrl } from '../../../app/lib/validation';

export const siteUrl = resolveSiteUrl(
  process.env.NUXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_SITE_URL,
);
