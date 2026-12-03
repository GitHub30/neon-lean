const CACHE_NAME = '__CACHE_VERSION__';
const PRECACHE_URLS = /*__PRECACHE_URLS__*/[];

const RELOAD_URLS = new Set(['./', './index.html', './manifest.webmanifest']);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_URLS.map((url) => {
            const req = RELOAD_URLS.has(url) ? new Request(url, { cache: 'reload' }) : new Request(url);
            return cache.add(req);
          })
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isAppShellPath(pathname) {
  const scopePath = new URL(self.registration.scope).pathname;
  return pathname === scopePath || pathname === `${scopePath}index.html`;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests
  if (request.mode === 'navigate') {
    const appShell = isAppShellPath(url.pathname);
    event.respondWith(
      fetch(request)
        .then((res) => {
          const ct = res.headers.get('content-type') || '';
          if (appShell && res.ok && !res.redirected && ct.includes('text/html')) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)));
          }
          return res;
        })
        .catch(() =>
          (appShell
            ? caches.match('./index.html').then((r) => r || caches.match('./'))
            : caches.match(request)
          ).then(
            (cached) =>
              cached ||
              new Response('Offline — please reconnect to view this resource.', {
                status: 503,
                headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              })
          )
        )
    );
    return;
  }

  // Content-hashed immutable assets: pure cache-first (zero unnecessary background refetch)
  const isHashedAsset = /\/assets\/.+-[A-Za-z0-9_-]{6,}\.(js|css)$/.test(url.pathname);
  if (isHashedAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((res) => {
            if (res && res.ok && !res.redirected) {
              const copy = res.clone();
              event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
            }
            return res;
          })
          .catch(() => new Response('Offline', { status: 503 }));
      })
    );
    return;
  }

  // Other same-origin static assets: stale-while-revalidate with guaranteed Response fallback
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((res) => {
          if (res && res.ok && !res.redirected) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
          }
          return res;
        })
        .catch(() => cached || new Response('Offline', { status: 503 }));
      return cached || fetchPromise;
    })
  );
});
