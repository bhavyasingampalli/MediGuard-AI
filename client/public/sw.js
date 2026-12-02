const CACHE_NAME = 'mediguard-cache-v2';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.json',
];

// Install Event - Safely cache app shell assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          ASSETS_TO_CACHE.map((asset) =>
            cache.add(asset).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

// Activate Event - Clean old caches and take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cache) => {
            if (cache !== CACHE_NAME) {
              return caches.delete(cache);
            }
            return undefined;
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

// Fetch Event - Bypass all non-GET and all API/backend requests
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Never intercept POST, PUT, PATCH, DELETE, or any non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Bypass cross-origin, API, health, and upload requests completely
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/health') ||
    url.pathname.startsWith('/uploads')
  ) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then((networkResponse) => {
          if (
            !networkResponse ||
            networkResponse.status !== 200 ||
            networkResponse.type !== 'basic'
          ) {
            return networkResponse;
          }

          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return Response.error();
        });
    })
  );
});

// Handle local medication reminder notification trigger
self.addEventListener('show-notification', (event) => {
  const { title, body, data } = event.data || {};
  const options = {
    body,
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [200, 100, 200, 100, 200, 100, 400],
    data,
    actions: [
      { action: 'take', title: 'Take Medicine ✅' },
      { action: 'snooze', title: 'Snooze 5 Min ⏰' },
    ],
  };

  event.waitUntil(self.registration.showNotification(title || 'MediGuard Reminder', options));
});

// Handle notification actions click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const action = event.action;
  const reminderId = event.notification.data?.reminderId;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const client = clientList.find((c) => c.url.includes('/app/dashboard'));
      if (client) {
        client.focus();
        if (action === 'take') {
          client.postMessage({ type: 'SW_TAKE_MEDICINE', reminderId });
        } else if (action === 'snooze') {
          client.postMessage({ type: 'SW_SNOOZE_MEDICINE', reminderId });
        }
      } else {
        self.clients.openWindow('/app/dashboard').then((win) => {
          if (!win) return;
          setTimeout(() => {
            if (action === 'take') win.postMessage({ type: 'SW_TAKE_MEDICINE', reminderId });
            else if (action === 'snooze') win.postMessage({ type: 'SW_SNOOZE_MEDICINE', reminderId });
          }, 2000);
        });
      }
    })
  );
});
