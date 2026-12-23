/*! Mapa de crecida del río Paraguay · v0.7.1 · © 2026 RAÚL CARRILLO V. · RuralisData. Todos los derechos reservados. RCV-CRECIDA-PUBLICA-0.7.1-20261223 */
/* Service worker de la app de crecida (publica v0.7.1, armado 20261223084024).
   App y datos: primero lo guardado (funciona sin senal). Los datos nuevos los baja el boton "Actualizar datos"
   con ?red=..., que pasa directo a la red. Los tiles de OpenStreetMap (otro origen) NUNCA se guardan. */
var ED = 'publica', APP = 'crecida-' + ED + '-app-0.7.1-20261223084024', DAT = 'crecida-' + ED + '-datos';
var SHELL = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(APP).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf('crecida-' + ED + '-app-') === 0 && k !== APP; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  if (u.searchParams.has('red')) return;
  var buscar = (r.mode === 'navigate' && /\/$/.test(u.pathname)) ? new URL('index.html', u).href : r;
  e.respondWith(caches.match(buscar, { ignoreSearch: true }).then(function(hit){
    if (hit) return hit;
    return fetch(r).then(function(resp){
      if (resp && resp.ok && resp.type === 'basic'){
        var copia = resp.clone(), destino = /\/datos(_crea)?\//.test(u.pathname) ? DAT : APP;
        caches.open(destino).then(function(c){ c.put(r, copia); });
      }
      return resp;
    });
  }));
});
