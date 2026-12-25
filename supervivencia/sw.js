// Service worker de «Supervivencia»: guarda TODA la guía al instalarse
// para que funcione sin conexión desde la primera visita.
// Subir VERSION al cambiar cualquier archivo.
const VERSION = "supervivencia-v8";
const ARCHIVOS = [
  "./",
  "index.html",
  "manifest.json",
  "css/app.css",
  "js/util.js",
  "js/figuras.js",
  "js/figuras2.js",
  "js/datos-1.js",
  "js/datos-2.js",
  "js/datos-3.js",
  "js/datos-4.js",
  "js/datos-5.js",
  "js/datos-6.js",
  "js/datos-7.js",
  "js/datos-8.js",
  "js/herramientas4.js",
  "lib/qrcode/qrcode.js",
  "js/herramientas2.js",
  "js/herramientas3.js",
  "js/mapa-offline.js",
  "lib/leaflet/leaflet.js",
  "lib/leaflet/leaflet.css",
  "js/app.js",
  "icons/icono.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith("supervivencia-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la caché (rápido y sin red); en segundo plano se actualiza si hay conexión.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const enCache = await cache.match(req, { ignoreSearch: true });
      const red = fetch(req)
        .then((res) => { if (res && res.status === 200) cache.put(req, res.clone()); return res; })
        .catch(() => null);
      if (enCache) { e.waitUntil(red); return enCache; }
      const r = await red;
      if (r) return r;
      if (req.mode === "navigate") return cache.match("index.html");
      return new Response("", { status: 504 });
    })
  );
});
