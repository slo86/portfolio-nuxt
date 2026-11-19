<script setup lang="ts">
import type { ProjectCaseStudy } from '~/types/content';
import type { Dictionary } from '~/content/i18n';

const { images, index, messages } = defineProps<{
  images: ProjectCaseStudy['gallery'];
  index: number;
  messages: Dictionary['caseStudy']['lightbox'];
}>();
const emit = defineEmits<{ close: [] }>();
const dialog = useTemplateRef<HTMLDialogElement>('dialog');
const surface = useTemplateRef<HTMLElement>('surface');
const selected = shallowRef(index);
const image = computed(() => images[selected.value] ?? images[0]);
const direction = shallowRef<'forward' | 'backward'>('forward');
const counter = computed(() =>
  messages.counter
    .replace('{index}', String(selected.value + 1))
    .replace('{total}', String(images.length)),
);

function slide(step: -1 | 1) {
  direction.value = step > 0 ? 'forward' : 'backward';
  selected.value = (selected.value + step + images.length) % images.length;
}

let fade: Animation | undefined;
function close() {
  if (fade) return;
  const element = dialog.value;
  if (
    !element?.animate ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    emit('close');
    return;
  }
  fade = element.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 250,
    fill: 'forwards',
    easing: 'ease',
  });
  fade.onfinish = () => emit('close');
}

onMounted(() => {
  const element = dialog.value!;
  const previousFocus = document.activeElement;
  const root = document.documentElement;
  const overflow = root.style.overflow;
  element.showModal();
  element.focus({ preventScroll: true });
  root.style.overflow = 'hidden';

  onBeforeUnmount(() => {
    fade?.cancel();
    element.close();
    root.style.overflow = overflow;
    if (previousFocus instanceof HTMLElement)
      previousFocus.focus({ preventScroll: true });
  });
});

const { imageStyle, isZoomed, canZoomIn, zoomIn, zoomOut, panBy, wheel } =
  useLightboxViewport(surface, image, slide, close);
const toolbar = computed(
  () =>
    [
      { name: 'zoomIn', disabled: !canZoomIn.value, run: zoomIn },
      { name: 'zoomOut', disabled: !isZoomed.value, run: zoomOut },
      { name: 'close', disabled: false, run: close },
    ] as const,
);

const keyActions = new Map<string, () => void>([
  ['Escape', close],
  ['+', zoomIn],
  ['=', zoomIn],
  ['-', zoomOut],
  ['PageUp', () => slide(-1)],
  ['PageDown', () => slide(1)],
  ['ArrowLeft', () => (isZoomed.value ? panBy(50, 0) : slide(-1))],
  ['ArrowRight', () => (isZoomed.value ? panBy(-50, 0) : slide(1))],
  [
    'ArrowUp',
    () => {
      if (isZoomed.value) panBy(0, 50);
    },
  ],
  [
    'ArrowDown',
    () => {
      if (isZoomed.value) panBy(0, -50);
    },
  ],
]);
function keyboard(event: KeyboardEvent) {
  const act = keyActions.get(event.key);
  if (!act) return;
  event.preventDefault();
  event.stopPropagation();
  act();
}

const paths = {
  zoomIn:
    'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z M12 10h-2v2H9v-2H7V9h2V7h1v2h2v1z',
  zoomOut:
    'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14zM7 9h5v1H7z',
  close:
    'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  previous: 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
  next: 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
};
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="showcase-lightbox"
      :aria-label="messages.label"
      tabindex="-1"
      data-lenis-prevent
      @keydown="keyboard"
      @cancel.prevent="close"
    >
      <div ref="surface" class="lightbox-slide" @wheel.prevent="wheel">
        <Transition :name="`lightbox-${direction}`">
          <div :key="selected" class="lightbox-frame">
            <PortfolioImage
              class="lightbox-image"
              v-bind="image"
              loading="eager"
              :draggable="false"
              sizes="100vw"
              :style="imageStyle"
            />
          </div>
        </Transition>
      </div>
      <span class="sr-only" aria-live="polite">{{ counter }}</span>
      <div class="lightbox-toolbar">
        <button
          v-for="{ name, disabled, run } in toolbar"
          :key="name"
          type="button"
          :title="messages[name]"
          :aria-label="messages[name]"
          :disabled="disabled"
          @click="run"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path :d="paths[name]" />
          </svg>
        </button>
      </div>
      <button
        v-for="action in ['previous', 'next'] as const"
        :key="action"
        type="button"
        :class="`lightbox-${action}`"
        :title="messages[action]"
        :aria-label="messages[action]"
        @click="slide(action === 'previous' ? -1 : 1)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path :d="paths[action]" />
        </svg>
      </button>
    </dialog>
  </Teleport>
</template>

<style>
.showcase-lightbox {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  outline: 0;
  overflow: hidden;
  background: black;
  touch-action: none;
  overscroll-behavior: contain;
  user-select: none;
}
.showcase-lightbox::backdrop {
  background: black;
}
.lightbox-slide {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  overflow: hidden;
}
.lightbox-frame {
  position: absolute;
  inset: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
}
@media (prefers-reduced-motion: no-preference) {
  .showcase-lightbox[open] {
    animation: lightbox-open 250ms ease both;
  }
  .lightbox-forward-enter-active,
  .lightbox-forward-leave-active,
  .lightbox-backward-enter-active,
  .lightbox-backward-leave-active {
    transition: transform 500ms ease-in-out;
  }
  .lightbox-forward-enter-from,
  .lightbox-backward-leave-to {
    transform: translateX(130%);
  }
  .lightbox-forward-leave-to,
  .lightbox-backward-enter-from {
    transform: translateX(-130%);
  }
}
@keyframes lightbox-open {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
.lightbox-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.lightbox-toolbar {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  padding: 8px;
}
.showcase-lightbox button {
  appearance: none;
  background: transparent;
  border: 0;
  padding: 8px;
  line-height: 0;
  color: rgba(255, 255, 255, 0.8);
  filter: drop-shadow(2px 2px 2px rgba(0, 0, 0, 0.8));
}
.showcase-lightbox button:hover,
.showcase-lightbox button:focus-visible {
  color: white;
}
.showcase-lightbox button:disabled {
  color: rgba(255, 255, 255, 0.4);
  cursor: default;
}
.showcase-lightbox svg {
  width: 32px;
  height: 32px;
  fill: currentColor;
}
.showcase-lightbox .lightbox-previous,
.showcase-lightbox .lightbox-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  padding: 24px 16px;
}
.lightbox-previous {
  left: 0;
}
.lightbox-next {
  right: 0;
}
</style>
