<script setup lang="ts">
const { value, copyLabel, copiedLabel, failedLabel } = defineProps<{
  value: string;
  copyLabel: string;
  copiedLabel: string;
  failedLabel: string;
}>();
const status = shallowRef<'idle' | 'copied' | 'failed'>('idle');
const label = computed(() =>
  status.value === 'copied' ? copiedLabel : copyLabel,
);
const announcement = computed(() => {
  if (status.value === 'failed') return failedLabel;
  if (status.value === 'copied') return `${copiedLabel}: ${value}`;
  return '';
});

let attempt = 0;
let resetTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => {
  attempt++;
  clearTimeout(resetTimer);
});
async function copyAddress() {
  const currentAttempt = ++attempt;
  status.value = 'idle';
  clearTimeout(resetTimer);
  try {
    await navigator.clipboard.writeText(value);
    if (currentAttempt !== attempt) return;
    status.value = 'copied';
    resetTimer = setTimeout(() => {
      status.value = 'idle';
    }, 2000);
  } catch {
    if (currentAttempt === attempt) status.value = 'failed';
  }
}
</script>

<template>
  <button
    class="contact-copy-button"
    type="button"
    @click="copyAddress"
    :aria-label="`${label}: ${value}`"
    :title="label"
    :data-copied="status === 'copied' || undefined"
  >
    <PortfolioIcon :name="status === 'copied' ? 'CheckIcon' : 'CopyIcon'" />
    <span
      :class="status === 'failed' ? 'contact-copy-error' : 'sr-only'"
      role="status"
      >{{ announcement }}</span
    >
  </button>
</template>
