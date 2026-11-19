export default defineNuxtPlugin((app) => {
  // The restore script, the deferred enhancements and Vue must each work when
  // one of the others is slow. Execute hydration after its DOM and JSON exist.
  if (import.meta.dev) return;
  const assets = useRuntimeConfig().app.buildAssetsDir;
  app.ssrContext?.head.hooks.hook('tags:afterResolve', (context) => {
    const entries = context.tags.filter(
      (tag) =>
        tag.tag === 'script' &&
        tag.props.type === 'module' &&
        typeof tag.props.src === 'string' &&
        tag.props.src.startsWith(assets),
    );
    for (const tag of entries) {
      tag.props.async = '';
      tag.tagPosition = 'bodyClose';
      context.tags.splice(context.tags.indexOf(tag), 1);
      context.tags.push(tag);
    }
  });
});
