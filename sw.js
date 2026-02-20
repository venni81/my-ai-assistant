const CACHE_NAME = 'ai-companion-v1';
const urlsToCache = [
  '/ai-assistant/',
  '/ai-assistant/index.html',
  '/ai-assistant/style.css',
  '/ai-assistant/app.js',
  '/ai-assistant/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
