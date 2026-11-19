export default defineEventHandler(async (event) => {
  const png =
    await useStorage('assets:server').getItemRaw<Buffer>('social-preview.png');
  setResponseHeader(event, 'Content-Type', 'image/png');
  return png;
});
