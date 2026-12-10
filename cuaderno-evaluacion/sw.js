// El cuaderno se ha mudado a https://maubelozsi-spec.github.io/cuaderno-evaluacion/
// Este service worker solo se da de baja y borra su caché en los
// navegadores que llegaron a registrar el de la dirección antigua.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("cuaderno-") === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.registration.unregister(); }));
});
