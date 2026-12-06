const CACHE_VERSION = "v2";
const SHELL_CACHE = `mingli-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `mingli-static-${CACHE_VERSION}`;
const MEDIA_CACHE = `mingli-media-${CACHE_VERSION}`;
const ACTIVE_CACHES = [SHELL_CACHE, STATIC_CACHE, MEDIA_CACHE];

const SHELL_ASSETS = [
  "/",
  "/offline.html",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
];

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    await Promise.all(keys.slice(0, keys.length - maxEntries).map((k) => cache.delete(k)));
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => {})
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !ACTIVE_CACHES.includes(k)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept live API routes
  if (url.pathname.startsWith("/api/")) return;

  // 1. Immutable Next.js build chunks -> Cache-First (instant app boot!)
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const fresh = await fetch(request);
        if (fresh.ok) {
          cache.put(request, fresh.clone()).catch(() => {});
          trimCache(STATIC_CACHE, 120).catch(() => {});
        }
        return fresh;
      })
    );
    return;
  }

  // 2. Tarot / Static Images & Icons -> Stale-While-Revalidate (fast + bounded)
  if (
    url.pathname.startsWith("/tarot/") ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((fresh) => {
            if (fresh.ok) {
              cache.put(request, fresh.clone()).catch(() => {});
              trimCache(MEDIA_CACHE, 140).catch(() => {});
            }
            return fresh;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // 3. Page Navigation -> Network-First with cached app shell & offline.html fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((fresh) => {
          if (fresh.ok) {
            const clone = fresh.clone();
            caches.open(SHELL_CACHE).then((c) => c.put(request, clone)).catch(() => {});
          }
          return fresh;
        })
        .catch(async () => {
          const cachedExact = await caches.match(request);
          if (cachedExact) return cachedExact;
          const cachedRoot = await caches.match("/");
          if (cachedRoot) return cachedRoot;
          const offlinePage = await caches.match("/offline.html");
          return offlinePage || new Response("Offline", { status: 503 });
        })
    );
    return;
  }

  // 4. Other same-origin GET requests -> Network-First with cache fallback
  event.respondWith(
    fetch(request)
      .then((fresh) => {
        if (fresh.ok) {
          const clone = fresh.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(request, clone)).catch(() => {});
        }
        return fresh;
      })
      .catch(() => caches.match(request))
  );
});
