# Работа в portfolio-nuxt

Всегда пиши планы на русском языке.

Проект использует Nuxt 4, Vue 3 и TypeScript. Используй npm и версию Node.js из `.nvmrc`. Устанавливай зависимости из `package-lock.json` командой `npm ci`.

## Скилы

- Для маршрутизации, серверного рендеринга, загрузки данных и обработчиков Nitro используй `$nuxt`. В проекте закреплена редакция для Nuxt 4. [Инструкции](.agents/skills/nuxt/SKILL.md) · [Исходная версия](https://github.com/antfu/skills/tree/2814e65fe3095742fd648aa4e09afa76daaa428e/skills/nuxt)
- Для компонентов и composables на Vue используй `$vue-best-practices`. Компоненты проекта написаны с Composition API и `<script setup lang="ts">`. [Инструкции](.agents/skills/vue-best-practices/SKILL.md) · [Исходная версия](https://github.com/vuejs-ai/skills/tree/198f0cd8f7f9c0a3d9b566ccc16de6677519ee78/skills/vue-best-practices)

## Соглашения проекта

- Русские страницы доступны без языкового префикса, английские — под `/en`. Бери текущую локаль и словарь из `usePortfolioLocale()`, а ссылки строй через функции в `app/lib/locales.ts`.
- При добавлении кейса обнови каталог, перевод и реестр slug в `app/content`. Положи английскую статью в `app/content/case-studies/<slug>.md`, русскую — в соседний `<slug>.ru.md`. Реестр используется при пререндеринге и при построении sitemap.
- Обращайся к DOM в обработчиках событий, после монтирования компонента или в клиентском плагине. Скрипты, которые должны выполниться до гидратации, находятся в `app/lib/browser-bootstrap/`. Их собирает `scripts/browser-scripts.ts` в `public/scripts/`.

## Проверки

- `npm run check` проверяет форматирование Prettier, типы и запускает модульные тесты Vitest.
- `npm run format` применяет Prettier ко всему проекту. Для отдельного файла используй `npm exec -- prettier --write путь/к/файлу.vue`.
- Для изменений в навигации, гидратации и интерфейсе запускай соответствующие сценарии Playwright из `tests/e2e/`, например `npm run test:e2e -- tests/e2e/localization.spec.ts`.
