# Working in portfolio-nuxt

Always write plans in Russian.

This project uses Nuxt 4, Vue 3, and TypeScript. Use npm and the Node.js version specified in `.nvmrc`. Run `npm ci` to install dependencies from `package-lock.json`.

## Skills

- Use `$nuxt` for routing, server-side rendering, data fetching, and Nitro handlers. This project pins the Nuxt 4 version of the skill. [Instructions](.agents/skills/nuxt/SKILL.md) · [Upstream source](https://github.com/antfu/skills/tree/2814e65fe3095742fd648aa4e09afa76daaa428e/skills/nuxt)
- Use `$vue-best-practices` for Vue components and composables. Project components use the Composition API and `<script setup lang="ts">`. [Instructions](.agents/skills/vue-best-practices/SKILL.md) · [Upstream source](https://github.com/vuejs-ai/skills/tree/198f0cd8f7f9c0a3d9b566ccc16de6677519ee78/skills/vue-best-practices)

## Project conventions

- Serve Russian pages at the root and English pages under `/en`. Get the current locale and dictionary from `usePortfolioLocale()` and build links with the functions in `app/lib/locales.ts`.
- When adding a case study, update the project catalog, its translation, and the slug registry in `app/content`. Put the English article in `app/content/case-studies/<slug>.md` and the Russian article alongside it in `<slug>.ru.md`. Both prerendering and sitemap generation use the registry.
- Access the DOM in event handlers, after the component mounts, or in a client-side plugin. Keep scripts that must run before hydration in `app/lib/browser-bootstrap/`. The `scripts/browser-scripts.ts` build script bundles them into `public/scripts/`.

## Checks

- `npm run check` verifies formatting with Prettier, checks types, and runs the Vitest unit tests.
- Run `npm run format` to apply Prettier across the project. To format a single file, use `npm exec -- prettier --write path/to/file.vue`.
- For changes to navigation, hydration, or the interface, run the relevant Playwright tests in `tests/e2e/`, such as `npm run test:e2e -- tests/e2e/localization.spec.ts`.
