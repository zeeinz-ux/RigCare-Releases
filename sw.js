/* RigCare static cache. Cache-first for the release hub, network fallback for misses. */
var CACHE_NAME = 'rigcare-static-v18';
var PRECACHE = [
  './',
  './index.html',
  './assets/css/style.css',
  './assets/js/app.js',
  './install.ps1',
  './manifest.webmanifest',
  './assets/icons/favicon.png',
  './assets/icons/rigcare-logo.png',
  './assets/icons/rigcare-logo-dark.png',
  './assets/icons/rigcare-logo-light.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/og-cover.png',
  './robots.txt',
  './sitemap.xml',
  './assets/fonts/Inter-latin-var.woff2'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key !== CACHE_NAME;
      }).map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') {
    return;
  }

  var url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  var pathname = url.pathname;
  var isNetworkFirst =
    request.mode === 'navigate' ||
    pathname === '/' ||
    pathname.endsWith('/index.html') ||
    pathname.endsWith('/assets/js/app.js');

  if (isNetworkFirst) {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () {
        return caches.match(request).then(function (cached) {
          if (cached) {
            return cached;
          }
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return Response.error();
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(function (cached) {
      if (cached) {
        return cached;
      }

      return fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () {
        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return Response.error();
      });
    })
  );
});
