import type {
  Project,
  ProjectImage,
  ProjectLink,
  Skill,
  SkillCategoryId,
} from '../types/content';

interface ContentToValidate {
  projects: readonly Project[];
  skills: readonly Skill[];
  categories: readonly SkillCategoryId[];
  caseStudySlugs: readonly string[];
}

function collectUnique(values: readonly string[], label: string): Set<string> {
  const seen = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      throw new Error(`Duplicate ${label}: "${value}".`);
    }

    seen.add(value);
  }
  return seen;
}

function assertValidImage(
  image: ProjectImage,
  projectSlug: string,
  label: string,
): void {
  if (
    !image.src.startsWith('/images/') ||
    !image.alt.trim() ||
    !Number.isInteger(image.width) ||
    !Number.isInteger(image.height) ||
    image.width <= 0 ||
    image.height <= 0
  ) {
    throw new Error(
      `Project "${projectSlug}" needs ${label} with alt text and positive dimensions.`,
    );
  }
}

function assertValidProjectLink(
  link: Pick<ProjectLink, 'label' | 'href'>,
  projectSlug: string,
): void {
  let url: URL;
  try {
    url = new URL(link.href, 'https://portfolio.invalid');
  } catch {
    throw new Error(`Project "${projectSlug}" has an invalid cover link.`);
  }
  if (
    !link.label.trim() ||
    !link.href.trim() ||
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    !/^(https?:\/\/|\/(?!\/)|#[^\s])/.test(link.href)
  ) {
    throw new Error(
      `Project "${projectSlug}" needs a labeled http(s) cover link without credentials.`,
    );
  }
}

function validateProjectSkills(
  project: Project,
  skillIds: ReadonlySet<string>,
): void {
  collectUnique(
    project.skillIds,
    `skill reference in project "${project.slug}"`,
  );
  collectUnique(
    project.tagSkillIds ?? [],
    `tag skill in project "${project.slug}"`,
  );

  for (const skillId of project.skillIds) {
    if (!skillIds.has(skillId)) {
      throw new Error(
        `Project "${project.slug}" references unknown skill "${skillId}".`,
      );
    }
  }

  for (const tagSkillId of project.tagSkillIds ?? []) {
    if (!project.skillIds.includes(tagSkillId)) {
      throw new Error(
        `Project "${project.slug}" uses tag skill "${tagSkillId}" outside its stack.`,
      );
    }
  }
}

function validateCovers(project: Project): void {
  if (project.cover.length === 0) {
    throw new Error(`Project "${project.slug}" needs at least one cover.`);
  }

  for (const [index, cover] of project.cover.entries()) {
    assertValidImage(cover, project.slug, `cover ${index + 1}`);

    if (!cover.title.trim() || !cover.summary.trim()) {
      throw new Error(
        `Project "${project.slug}" needs complete copy for cover ${index + 1}.`,
      );
    }

    for (const link of cover.links) {
      assertValidProjectLink(link, project.slug);
    }
    if (cover.summaryLink) {
      assertValidProjectLink(cover.summaryLink, project.slug);
      if (!cover.summary.includes(cover.summaryLink.label)) {
        throw new Error(
          `Project "${project.slug}" summary must contain its link label.`,
        );
      }
    }
  }

  if (
    project.coverAutoplay &&
    (!Number.isFinite(project.coverAutoplay.delay) ||
      project.coverAutoplay.delay <= 0)
  ) {
    throw new Error(
      `Project "${project.slug}" needs a positive cover autoplay delay.`,
    );
  }
}

function validateCaseStudy(project: Project): void {
  if (!project.caseStudy.gallery.length) {
    throw new Error(
      `Project "${project.slug}" needs at least one gallery image.`,
    );
  }
  for (const [index, image] of project.caseStudy.gallery.entries()) {
    assertValidImage(
      image,
      project.slug,
      `showcase gallery image ${index + 1}`,
    );
  }

  if (
    !project.caseStudy.overview.title.trim() ||
    !project.caseStudy.overview.accent.trim() ||
    !project.caseStudy.outcome.trim()
  ) {
    throw new Error(
      `Project "${project.slug}" needs complete case study copy.`,
    );
  }

  if (project.caseStudy.results.length !== 4) {
    throw new Error(
      `Project "${project.slug}" needs exactly four case study results.`,
    );
  }

  for (const result of project.caseStudy.results) {
    if (!result.value.trim() || !result.label.trim()) {
      throw new Error(
        `Project "${project.slug}" has an incomplete case study result.`,
      );
    }

    if (project.sample && result.kind === 'measured') {
      throw new Error(
        `Sample project "${project.slug}" cannot claim measured results.`,
      );
    }
  }
}

export function validateContent({
  projects,
  skills,
  categories,
  caseStudySlugs,
}: ContentToValidate): void {
  const projectSlugs = collectUnique(
    projects.map(({ slug }) => slug),
    'project slug',
  );
  const skillIds = collectUnique(
    skills.map(({ id }) => id),
    'skill id',
  );
  const categoryIds = collectUnique(categories, 'category id');
  const caseStudyIds = collectUnique(caseStudySlugs, 'case study slug');

  for (const project of projects) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
      throw new Error(`Invalid project slug: "${project.slug}".`);
    }

    if (!caseStudyIds.has(project.slug)) {
      throw new Error(`Missing case study for project "${project.slug}".`);
    }

    if (
      ![
        project.title,
        project.category,
        project.summary,
        project.role,
        project.period,
      ].every((value) => value.trim())
    ) {
      throw new Error(`Project "${project.slug}" needs complete metadata.`);
    }
    validateProjectSkills(project, skillIds);
    validateCovers(project);
    validateCaseStudy(project);
  }

  for (const skill of skills) {
    if (!categoryIds.has(skill.categoryId)) {
      throw new Error(
        `Skill "${skill.id}" references unknown category "${skill.categoryId}".`,
      );
    }
  }

  for (const slug of caseStudySlugs) {
    if (!projectSlugs.has(slug)) {
      throw new Error(`Case study "${slug}" has no project metadata.`);
    }
  }
}

export function resolveSiteUrl(value: string | undefined): string {
  const configuredValue = value ?? 'https://example.com';
  let url: URL;

  try {
    url = new URL(configuredValue);
  } catch {
    throw new Error(
      'NUXT_PUBLIC_SITE_URL must be a valid http(s) origin, such as https://your-domain.com.',
    );
  }

  if (
    !/^https?:\/\/[^/?#\s\\]+\/?$/i.test(configuredValue) ||
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'NUXT_PUBLIC_SITE_URL must be an http(s) origin without credentials, a path, query, or fragment.',
    );
  }

  return url.origin;
}
