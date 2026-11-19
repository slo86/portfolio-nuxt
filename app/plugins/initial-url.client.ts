// These prerendered pages use the path alone for content. Let Vue Router start
// directly at the visitor's query and fragment, preserving the restored viewport.
export default defineNuxtPlugin({
  name: 'portfolio-initial-url',
  // The payload is revived at -30 and routing starts in the pre phase (-20).
  order: -25,
  dependsOn: ['nuxt:revive-payload:client'],
  setup(app) {
    if (
      app.payload.prerenderedAt &&
      app.payload.path === location.pathname &&
      (location.search || location.hash)
    ) {
      delete app.payload.path;
    }
  },
});
