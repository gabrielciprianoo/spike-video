// StrictMode's dev-mode double-invoke of effects (setup->cleanup->setup) was
// racing with the <video>/<img> load: any create/revoke pairing tied to
// React's render or effect lifecycle ended up revoking the URL a still-mounted
// element was trying to fetch, especially on larger video blobs. Keeping the
// mapping at module scope, outside React entirely, sidesteps that race.
//
// Trade-off: URLs are never explicitly revoked, so they live until the tab
// closes. Acceptable for this spike's scope (a handful of manual captures per
// session), not for a long-lived production session.
const cache = new WeakMap<Blob, string>();

export function getObjectUrl(blob: Blob): string {
  const cached = cache.get(blob);
  if (cached) {
    return cached;
  }
  const url = URL.createObjectURL(blob);
  cache.set(blob, url);
  return url;
}
