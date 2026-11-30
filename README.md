# Portfolio

This portfolio uses Nuxt 4, Vue 3, and TypeScript. The Russian (`/`) and English (`/en`) versions each include a home page and five case studies. Nuxt prerenders all 12 pages at build time. Nuxt Image processes local images, and Embla powers the carousels.

## Local development

Use Node.js 24 and npm. From the project root, install the dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open the site at [localhost:3000](http://localhost:3000).

## Production build

```sh
npm run build
npm run start
```

Set `NITRO_PORT` to change the server port. For a custom domain, set `NUXT_PUBLIC_SITE_URL` before building. The default is `https://example.com`, as shown in `.env.example`. The site uses this URL for canonical links, alternate language links, Open Graph metadata, and the sitemap.

## Content

Interface text, the project catalog, translations, and contact details are in `app/content`. Each case study has one Markdown file per language in `app/content/case-studies`. The build converts these files to HTML. Source images and PDFs are in `public`. To show the CV download button, set `showCvButton` to `true` in `app/content/site.ts`.

## Checks

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

`npm run check` checks formatting and types, then runs the Vitest unit tests. Use `npm run format:check` to check formatting on its own or `npm run format` to apply Prettier.

Playwright builds the site for production and starts it locally on port 3100 to test routes, responsive layouts, accessibility, and interactions. To test a build that is already running, set `PLAYWRIGHT_BASE_URL` to its URL.
