import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { caseStudySlugs } from '../../app/content/case-studies/registry';
import { projects } from '../../app/content/projects';
import { categories, skills } from '../../app/content/skills';
import { siteConfig } from '../../app/content/site';
import {
  getProjectBySlug,
  getProjects,
  getSkillNames,
} from '../../app/lib/catalog';
import { localizeProjects } from '../../app/content/project-translations';
import { locales } from '../../app/lib/locales';
import { resolveSiteUrl, validateContent } from '../../app/lib/validation';
import type { Project } from '../../app/types/content';

const catalog = { projects, skills, categories, caseStudySlugs };

describe('authored portfolio content', () => {
  it('keeps localized Markdown files in sync with the case study registry', () => {
    const files = readdirSync(
      new URL('../../app/content/case-studies/', import.meta.url),
    ).filter((file) => file.endsWith('.md'));
    const registered = caseStudySlugs.flatMap((slug) => [
      `${slug}.md`,
      `${slug}.ru.md`,
    ]);
    expect(files.sort()).toEqual(registered.sort());
  });

  it('requires localized CV files when the download is enabled', () => {
    if (siteConfig.showCvButton) {
      expect(Object.keys(siteConfig.cvUrls ?? {}).sort()).toEqual(
        [...locales].sort(),
      );
    }
    for (const cvUrl of Object.values(siteConfig.cvUrls ?? {})) {
      expect(cvUrl).toMatch(/^\/cv\/.+\.pdf$/);
      expect(existsSync(new URL(`../../public${cvUrl}`, import.meta.url))).toBe(
        true,
      );
    }
  });

  it.each(locales)('validates all content and local assets in %s', (locale) => {
    const localized = getProjects(locale);
    expect(() =>
      validateContent({ ...catalog, projects: localized }),
    ).not.toThrow();
    for (const project of localized) {
      const suffix = locale === 'en' ? '' : `.${locale}`;
      expect(
        existsSync(
          new URL(
            `../../app/content/case-studies/${project.slug}${suffix}.md`,
            import.meta.url,
          ),
        ),
      ).toBe(true);
      for (const image of [...project.cover, ...project.caseStudy.gallery]) {
        expect(
          existsSync(new URL(`../../public${image.src}`, import.meta.url)),
          image.src,
        ).toBe(true);
      }
    }
  });

  it('sorts projects without changing authored order', () => {
    const originalOrder = projects.map(({ slug }) => slug);
    const ordered = getProjects();
    expect(ordered.map(({ order }) => order)).toEqual(
      [...projects].map(({ order }) => order).sort((a, b) => a - b),
    );
    expect(projects.map(({ slug }) => slug)).toEqual(originalOrder);
    for (const slug of ['missing-project', 'constructor', '__proto__']) {
      expect(getProjectBySlug(slug)).toBeUndefined();
    }
  });

  it('resolves skill names in the requested order', () => {
    expect(getSkillNames(['vue', 'typescript'])).toEqual(['Vue', 'TypeScript']);
    expect(() => getSkillNames(['unknown'])).toThrow(/unknown skill/i);
  });

  it('translates copy while preserving project identities, images and destinations', () => {
    for (const english of getProjects('en')) {
      const russian = getProjectBySlug(english.slug, 'ru')!;
      expect(russian.summary).not.toBe(english.summary);
      expect(russian.skillIds).toEqual(english.skillIds);
      expect(russian.sample).toBe(english.sample);
      expect(russian.cover.map(({ src }) => src)).toEqual(
        english.cover.map(({ src }) => src),
      );
      expect(
        russian.cover.map(({ links }) => links.map(({ href }) => href)),
      ).toEqual(
        english.cover.map(({ links }) => links.map(({ href }) => href)),
      );
      expect(russian.caseStudy.results.map(({ kind }) => kind)).toEqual(
        english.caseStudy.results.map(({ kind }) => kind),
      );
    }
  });

  it('rejects missing translations instead of silently mixing languages', () => {
    expect(() =>
      localizeProjects([{ ...projects[0], slug: 'untranslated' }], 'ru'),
    ).toThrow(/missing Russian translation/i);
    expect(() =>
      localizeProjects(
        [
          {
            ...projects[0],
            cover: [...projects[0].cover, projects[0].cover[0]],
          },
        ],
        'ru',
      ),
    ).toThrow(/incomplete Russian translation/i);
    expect(() =>
      localizeProjects(
        [
          {
            ...projects[0],
            cover: [
              { ...projects[0].cover[0], links: [] },
              ...projects[0].cover.slice(1),
            ],
          },
        ],
        'ru',
      ),
    ).toThrow(/incomplete Russian translation/i);
  });

  it.each(locales)(
    'keeps sample results explicitly illustrative in %s',
    (locale) => {
      for (const project of getProjects(locale).filter(
        ({ sample }) => sample,
      )) {
        expect(
          project.caseStudy.results.every(({ kind }) => kind === 'target'),
        ).toBe(true);
      }
    },
  );
});

describe('content validation failures', () => {
  it.each([
    'javascript:alert(1)',
    'data:text/html,test',
    '//example.com',
    '',
    'https://user:password@example.com',
    'not a link',
  ])('rejects invalid project links: %s', (href) => {
    const project: Project = {
      ...projects[0],
      cover: [
        {
          ...projects[0].cover[0],
          links: [{ label: 'Demo', kind: 'demo', href }],
        },
      ],
    };
    expect(() =>
      validateContent({
        ...catalog,
        projects: [project, ...projects.slice(1)],
      }),
    ).toThrow(/cover link/i);
  });

  it('rejects duplicate stack entries and tags outside the stack', () => {
    expect(() =>
      validateContent({
        ...catalog,
        projects: [
          { ...projects[0], skillIds: ['vue', 'vue'] },
          ...projects.slice(1),
        ],
      }),
    ).toThrow(/duplicate skill reference/i);
    expect(() =>
      validateContent({
        ...catalog,
        projects: [
          { ...projects[0], tagSkillIds: ['missing'] },
          ...projects.slice(1),
        ],
      }),
    ).toThrow(/outside its stack/i);
  });

  it('rejects links whose summary label would silently disappear', () => {
    const project: Project = {
      ...projects[0],
      cover: [
        {
          ...projects[0].cover[0],
          summaryLink: { label: 'Missing label', href: 'https://example.com' },
        },
      ],
    };
    expect(() =>
      validateContent({
        ...catalog,
        projects: [project, ...projects.slice(1)],
      }),
    ).toThrow(/summary must contain/i);
  });

  it('rejects ambiguous project, skill, and category identities', () => {
    expect(() =>
      validateContent({ ...catalog, projects: [...projects, projects[0]] }),
    ).toThrow(/duplicate project slug/i);
    expect(() =>
      validateContent({ ...catalog, skills: [...skills, skills[0]] }),
    ).toThrow(/duplicate skill id/i);
    expect(() =>
      validateContent({
        ...catalog,
        categories: [...categories, categories[0]],
      }),
    ).toThrow(/duplicate category id/i);
  });

  it('rejects a project referencing a missing skill', () => {
    const changedProject = { ...projects[0], skillIds: ['missing-skill'] };

    expect(() =>
      validateContent({
        ...catalog,
        projects: [changedProject, ...projects.slice(1)],
      }),
    ).toThrow(/unknown skill/i);
  });

  it('rejects a skill whose category was removed', () => {
    expect(() =>
      validateContent({
        ...catalog,
        categories: categories.filter((id) => id !== 'frontend'),
      }),
    ).toThrow(/unknown category/i);
  });

  it('rejects missing case studies and cases without project metadata', () => {
    expect(() =>
      validateContent({ ...catalog, caseStudySlugs: caseStudySlugs.slice(1) }),
    ).toThrow(/missing case study/i);
    expect(() =>
      validateContent({
        ...catalog,
        caseStudySlugs: [...caseStudySlugs, 'orphan-case'],
      }),
    ).toThrow(/no project metadata/i);
  });

  it('requires meaningful alternative text and valid image dimensions', () => {
    for (const cover of [
      { ...projects[0].cover[0], alt: ' ' },
      { ...projects[0].cover[0], width: 0 },
      { ...projects[0].cover[0], height: Number.NaN },
      { ...projects[0].cover[0], width: 1.5 },
    ]) {
      const changedCovers = [
        cover,
        ...projects[0].cover.slice(1),
      ] as Project['cover'];

      expect(() =>
        validateContent({
          ...catalog,
          projects: [
            { ...projects[0], cover: changedCovers },
            ...projects.slice(1),
          ],
        }),
      ).toThrow(/alt text and positive dimensions/i);
    }
  });

  it('requires complete slide copy and a positive autoplay delay', () => {
    const coverWithoutTitle = { ...projects[0].cover[0], title: ' ' };

    expect(() =>
      validateContent({
        ...catalog,
        projects: [
          { ...projects[0], cover: [coverWithoutTitle] },
          ...projects.slice(1),
        ],
      }),
    ).toThrow(/complete copy/i);

    expect(() =>
      validateContent({
        ...catalog,
        projects: [
          { ...projects[0], coverAutoplay: { delay: 0 } },
          ...projects.slice(1),
        ],
      }),
    ).toThrow(/positive cover autoplay delay/i);
  });

  it('rejects measured results on sample projects', () => {
    const changedProject = { ...projects[0], sample: true };

    expect(() =>
      validateContent({
        ...catalog,
        projects: [changedProject, ...projects.slice(1)],
      }),
    ).toThrow(/cannot claim measured results/i);
  });
});

describe('public site origin', () => {
  it('uses an explicit placeholder until the deployment origin is configured', () => {
    expect(resolveSiteUrl(undefined)).toBe('https://example.com');
    expect(resolveSiteUrl('https://portfolio.example/')).toBe(
      'https://portfolio.example',
    );
    expect(resolveSiteUrl('http://localhost:3000')).toBe(
      'http://localhost:3000',
    );
  });

  it.each([
    'not-a-url',
    'ftp://portfolio.example',
    'https://user:password@portfolio.example',
    'https://portfolio.example/subpath',
    'https://portfolio.example?preview=true',
    'https://portfolio.example#work',
    'https://portfolio.example/../',
    'https://portfolio.example\\\\evil',
    ' https://portfolio.example ',
  ])('rejects an invalid or non-origin value: %s', (value) => {
    expect(() => resolveSiteUrl(value)).toThrow(/NUXT_PUBLIC_SITE_URL/);
  });
});
