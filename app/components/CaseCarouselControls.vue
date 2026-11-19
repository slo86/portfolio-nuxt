<script setup lang="ts">
defineProps<{
  label: string;
  previousLabel: string;
  nextLabel: string;
  canScrollPrev: boolean;
  canScrollNext: boolean;
}>();
const emit = defineEmits<{ navigate: [direction: 'previous' | 'next'] }>();
</script>

<template>
  <div role="group" :aria-label="label">
    <button
      type="button"
      class="case-carousel-control case-carousel-control--previous"
      :aria-label="previousLabel"
      :disabled="!canScrollPrev"
      @click="emit('navigate', 'previous')"
    >
      <PortfolioIcon name="ArrowRight" width="20" height="20" />
    </button>
    <button
      type="button"
      class="case-carousel-control"
      :aria-label="nextLabel"
      :disabled="!canScrollNext"
      @click="emit('navigate', 'next')"
    >
      <PortfolioIcon name="ArrowRight" width="20" height="20" />
    </button>
  </div>
</template>
