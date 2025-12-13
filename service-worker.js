// service-worker.js

const CACHE_NAME = 'glamour-v3';

// Lista de recursos que queremos precachear (ajusta si añades archivos)
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './login.html',
  './css/styles.css',
  './scripts/login.js',
  './scripts/sintaxis.js',
  './img/kanelas.png',
  './img/servicio1.png',
  './img/servicio2.png',
  './img/servicio3.png',
  './img/favicon.png',
  './img/Icon512.png',
  './img/Icon192.png'
];

// Instalación: precachear recursos esenciales
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(PRECACHE_ASSETS);
    })
  );
  // Activar inmediatamente la nueva versión del SW
  self.skipWaiting();
});

// Activación: eliminar caches viejos
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  // Tomar control inmediato de las páginas
  self.clients.claim();
});

// Helper: detectar peticiones a recursos estáticos (heurística simple)
function isStaticResource(request) {
  const dest = request.destination;
  if (dest === 'style' || dest === 'script' || dest === 'image' || dest === 'font') return true;
  const url = request.url;
  return url.endsWith('.css') || url.endsWith('.js') || url.endsWith('.png') ||
         url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.svg') ||
         url.endsWith('.webp') || url.endsWith('.woff') || url.endsWith('.woff2') || url.endsWith('.ico');
}

// Fetch: estrategia mixta segura
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  // 1) Nunca cachear ni procesar peticiones que no sean GET (POST/PUT/DELETE)
  if (req.method !== 'GET') {
    // Intentar la red directamente (no cacheamos respuestas no-GET)
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 2) Peticiones a la API -> NETWORK FIRST (no almacenamos respuestas dinámicas)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(req)
        .then(networkResponse => {
          // Devolver respuesta de red tal cual; no la cacheamos
          return networkResponse;
        })
        .catch(() => {
          // Si la red falla, intentar servir una versión cacheada (sólo en GETs que se hayan cacheado)
          return caches.match(req).then(cached => {
            if (cached) return cached;
            // Si no hay cached API, fallback a la shell (index.html)
            return caches.match('./index.html');
          });
        })
    );
    return;
  }

  // 3) Navegación (pedir HTML, por ejemplo al escribir una ruta) -> NETWORK FIRST con fallback index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(response => {
          // Si la respuesta es válida, opcionalmente la guardamos en cache para mejorar offline
          try {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(req, copy);
            });
          } catch (e) {
            // Si falla el cache.put no hacemos nada (no queremos romper la respuesta)
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 4) Recursos estáticos (css/js/img) -> CACHE FIRST, y si no hay, ir a la red y cachear
  if (isStaticResource(req)) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) {
          return cached;
        }
        // No estaba en cache -> buscar en red
        return fetch(req)
          .then(networkResponse => {
            // Guardar en cache sólo respuestas válidas (status 200)
            if (networkResponse && networkResponse.status === 200 && (networkResponse.type === 'basic' || networkResponse.type === 'cors')) {
              const clone = networkResponse.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
            }
            return networkResponse;
          })
          .catch(() => {
            // Si la petición es una imagen, devolver fallback cacheado (kanelas.png) si existe
            if (req.destination === 'image') {
              return caches.match('./img/kanelas.png');
            }
            // Último recurso: devolver index.html desde cache (shell)
            return caches.match('./index.html');
          });
      })
    );
    return;
  }

  // 5) Por defecto: intento red y fallback a cache si falla
  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});
