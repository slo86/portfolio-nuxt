<script setup lang="ts">
import { getCaseArticleLoader } from '~/content/case-studies/articles';
import { getProjectBySlug } from '~/lib/catalog';

const route = useRoute();
const { locale, messages } = usePortfolioLocale();
const project = getProjectBySlug(String(route.params.slug), locale.value);
const loadArticle = project && getCaseArticleLoader(project.slug, locale.value);
let article: string | undefined;

if (project && loadArticle) {
  const { data, error } = await useAsyncData(
    `case:${locale.value}:${project.slug}`,
    loadArticle,
  );
  if (error.value) throw error.value;
  article = data.value;
}
if (project && article) {
  usePortfolioHead(locale.value, project);
  usePageReveal();
}
</script>
<template>
  <main v-if="project && article" id="main-content" tabindex="-1">
    <CaseStudyLayout
      :project="project"
      :messages="messages.caseStudy"
      :article="article"
    />
  </main>
  <NotFoundPage v-else />
</template>
