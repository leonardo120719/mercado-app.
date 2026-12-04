/* Púlpito Bible — offline app shell, shared by web and Android PWA */
"use strict";
const CACHE_NAME = "pulpito-bible-shell-v88-exegesis-commentary-recovery";
const APP_SHELL = [
  "/scripture-references.js?v=20261130-reference-routing",
  "/reference-review.js?v=20261130-reference-routing",
  "/ebook-modules.js?v=20261130-reference-routing",
  "/ebook-mobi.js",
  "/commentary-marks.js?v=20261123-ebooks",
  "/morphology.js?v=20261119-morphology-tutor",
  "/morphology-codes.json",
  "/morphology-samples.json",
  "/",
  "/pulpito.html",
  "/styles.css?v=20261122-comment-marks",
  "/window-ui.js?v=20261130-reference-routing",
  "/split-study.js?v=20261121-comment-close",
  "/app.js?v=20261204-exegesis-commentary-recovery",
  "/pulpito-manifest.webmanifest"
];
const CDN_HOSTS = new Set([
  "cdn.jsdelivr.net",
  "cdnjs.cloudflare.com",
  "fonts.googleapis.com",
  "fonts.gstatic.com"
]);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(APP_SHELL.map(async path => {
      try {
        const response = await fetch(path, { cache: "reload" });
        if (response.ok) await cache.put(path, response);
      } catch (_) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("pulpito-bible-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    if (!CDN_HOSTS.has(url.hostname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok || response.type === "opaque") await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return new Response("", { status: 504, statusText: "Offline" });
      }
    })());
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) ||
          (await cache.match("/pulpito.html")) ||
          new Response("Púlpito Bible: abra o aplicativo online uma vez para preparar o cache.", {
            status: 503,
            headers: { "Content-Type": "text/plain;charset=utf-8" }
          });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    const critical = ["/", "/index.html", "/pulpito.html", "/app.js", "/styles.css", "/pulpito-manifest.webmanifest"].includes(url.pathname);
    if (cached && !critical) return cached;
    try {
      const response = await fetch(request, { cache: critical ? "no-store" : "default" });
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (_) {
      return cached || new Response("", { status: 504, statusText: "Offline" });
    }
  })());
});




