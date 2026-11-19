export default defineEventHandler((event) => {
  const { pathname, search } = getRequestURL(event);
  let destination: string | undefined;

  if (pathname.length > 1 && pathname.endsWith('/')) {
    destination = pathname.replace(/\/+$/, '');
  } else if (/^\/ru(?:\/|$)/i.test(pathname)) {
    destination = pathname.slice(3);
  } else if (/^\/(?:en\/)?projects\/relay$/i.test(pathname)) {
    destination = /^\/en\//i.test(pathname)
      ? '/en/projects/get-content'
      : '/projects/get-content';
  }

  if (destination !== undefined) {
    return sendRedirect(
      event,
      '/' + destination.replace(/^\/+/, '') + search,
      308,
    );
  }
});
