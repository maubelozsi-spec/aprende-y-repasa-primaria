// Service worker del Cuaderno de evaluación: hace la app instalable y
// permite abrirla sin conexión con la última versión descargada.
// Estrategia "red primero": con conexión siempre se usa lo más nuevo
// (no hay riesgo de quedarse con una versión antigua); sin conexión se
// sirve la copia guardada. Las llamadas a Firestore no pasan por aquí:
// Firestore tiene su propia caché local (js/firebase-init.js).
const CACHE = "cuaderno-v1";
const BASE = [
  "./", "index.html", "manifest.webmanifest",
  "img/icon-192.png", "img/icon-512.png",
  "img/logo-junta.png", "img/logo-centro.png"
];
const EXTERNOS = ["https://www.gstatic.com/firebasejs/", "https://fonts.googleapis.com/", "https://fonts.gstatic.com/"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BASE); }).catch(function () {}));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("cuaderno-") === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = req.url;
  const propio = url.indexOf(self.location.origin + "/") === 0;
  if (!propio && !EXTERNOS.some(function (p) { return url.indexOf(p) === 0; })) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && (res.ok || res.type === "opaque")) {
      const copia = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copia); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (r) {
      if (r) return r;
      if (req.mode === "navigate") return caches.match("index.html");
      return Response.error();
    });
  }));
});
