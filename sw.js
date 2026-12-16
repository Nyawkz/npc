const CACHE_PREFIX = "npc-dummy-lab-";
const APP_VERSION = "2.0.0";
const CACHE_NAME = CACHE_PREFIX + APP_VERSION;
const APP_SHELL = ["./", "./index.html", "./manifest.json", "./icon.svg", "./version.json"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return response;
    }).catch(() => caches.match(event.request).then(cached => cached || (event.request.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});

self.addEventListener("message", event => {
  if (event.data === "GET_VERSION") event.ports[0]?.postMessage({ version: APP_VERSION });
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});