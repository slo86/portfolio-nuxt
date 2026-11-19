import { projects } from '../content/projects';
import { localizeProjects } from '../content/project-translations';
import { skills } from '../content/skills';
import { defaultLocale, type Locale } from './locales';
import type { Project } from '../types/content';

const orderedProjects: readonly Project[] = [...projects].sort(
  (a, b) => a.order - b.order,
);
const localizedProjects: Readonly<Record<Locale, readonly Project[]>> = {
  en: orderedProjects,
  ru: localizeProjects(orderedProjects, 'ru'),
};
const skillNames = new Map<string, string>(
  skills.map(({ id, name }) => [id, name]),
);

export function getSkillNames(ids: readonly string[]): string[] {
  return ids.map((id) => {
    const name = skillNames.get(id);
    if (!name) throw new Error(`Unknown skill "${id}".`);
    return name;
  });
}

export function getProjects(
  locale: Locale = defaultLocale,
): readonly Project[] {
  return localizedProjects[locale];
}

export function getProjectBySlug(
  slug: string,
  locale: Locale = defaultLocale,
): Project | undefined {
  return getProjects(locale).find((project) => project.slug === slug);
}
