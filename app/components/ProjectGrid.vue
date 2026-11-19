<script setup lang="ts">
import type { Locale } from '~/lib/locales';
import type { Project, ProjectContactCardContent } from '~/types/content';
const props = defineProps<{
  projects: readonly Project[];
  locale: Locale;
  conceptProjectLabel: string;
  contactCard: ProjectContactCardContent;
}>();
const visibleProjects = computed(() =>
  props.projects.filter((p) => p.presentation?.showInGrid !== false),
);
</script>

<template>
  <div id="project-list" class="project-grid">
    <ProjectCard
      v-for="(project, index) in visibleProjects"
      :key="project.slug"
      :project="project"
      :index="index + 1"
      :locale="locale"
      :conceptProjectLabel="conceptProjectLabel"
    /><ProjectContactCard
      :content="contactCard"
      :index="visibleProjects.length + 1"
    />
  </div>
</template>
