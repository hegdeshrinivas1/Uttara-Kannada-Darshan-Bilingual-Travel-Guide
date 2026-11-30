const CACHE_NAME = "uk-darshan-v3";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./404.html",
  "./css/style.css",
  "./js/app.js",
  "./data/places.json",
  "./data/itineraries.json",
  "./i18n/en.json",
  "./i18n/kn.json",
  "./manifest.json",
  "./images/favicon.svg",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/hero-poster.jpg",
  "./images/hero-poster.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    // Do not cache third-party weather/tiles/analytics unpredictably
    return;
  }

  // Skip range video streams
  if (url.pathname.includes("/videos/")) return;

  if (url.pathname.includes("/images/")) {
    // Cache-first for optimized local photos
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((resp) => {
            if (resp && resp.status === 200) {
              const copy = resp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return resp;
          })
      )
    );
    return;
  }

  // Stale-while-revalidate for HTML, CSS, JS, JSON data, i18n
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((resp) => {
          if (resp && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return resp;
        })
        .catch(() => cached || caches.match("./404.html"));
      return cached || networkFetch;
    })
  );
});
