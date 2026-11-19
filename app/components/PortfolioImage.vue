<script setup lang="ts">
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    src: string;
    alt: string;
    width?: number;
    height?: number;
    sizes?: string;
    fill?: boolean;
    preload?: boolean;
    hoverOnly?: boolean;
    loading?: 'eager' | 'lazy';
  }>(),
  { loading: 'lazy', sizes: '100vw' },
);
const image = useImage();
const maxWidth = 3840;
const widths = [
  32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048,
];
const raster = computed(() => !props.src.endsWith('.svg'));
const largestWidth = computed(() =>
  Math.min(props.width ?? maxWidth, maxWidth),
);
const url = (width: number) =>
  image(props.src, { width, quality: 75, format: 'webp' });
const srcset = computed(() => {
  if (!raster.value) return undefined;
  const ratios = Array.from(props.sizes.matchAll(/(?:^|\s)(\d+)vw/g), (match) =>
    Number(match[1]),
  );
  const minimum = ratios.length ? (640 * Math.min(...ratios)) / 100 : 0;
  return widths
    .filter((width) => width >= minimum && width < largestWidth.value)
    .concat(largestWidth.value)
    .map((width) => url(width) + ' ' + width + 'w')
    .join(', ');
});
const source = computed(() =>
  raster.value ? url(largestWidth.value) : props.src,
);
const fillStyle = computed(() =>
  props.fill
    ? {
        position: 'absolute' as const,
        inset: 0,
        height: '100%',
        width: '100%',
        color: 'transparent',
      }
    : { color: 'transparent' },
);
const pixel = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
useHead(() => ({
  link: props.preload
    ? [
        {
          rel: 'preload',
          as: 'image',
          imagesrcset: srcset.value,
          imagesizes: props.sizes,
          href: srcset.value ? undefined : source.value,
        },
      ]
    : [],
}));
</script>
<template>
  <picture v-if="hoverOnly">
    <source
      media="(min-width: 768px) and (hover: hover) and (pointer: fine)"
      :srcset="srcset || source"
      :sizes="sizes"
    />
    <img
      v-bind="$attrs"
      :style="fillStyle"
      :src="pixel"
      alt=""
      aria-hidden="true"
      decoding="async"
      loading="lazy"
    />
  </picture>
  <img
    v-else
    v-bind="$attrs"
    :alt="alt"
    :style="fillStyle"
    :width="width"
    :height="height"
    :loading="preload ? 'eager' : loading"
    decoding="async"
    :sizes="raster ? sizes : undefined"
    :srcset="srcset"
    :src="source"
  />
</template>
