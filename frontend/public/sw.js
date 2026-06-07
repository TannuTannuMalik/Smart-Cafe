// ═══════════════════════════════════════════════════════════
// DESIGN PATTERN: Proxy Pattern
// The service worker acts as a network proxy intercepting
// ALL fetch() requests from the browser.
// Strategy per resource type:
//   - Static assets (/index.html, /manifest.json) → Cache First
//   - API calls (/api/*) → Network First with offline fallback
// Architectural attribute addressed: PERFORMANCE
// Static assets served from cache with zero network latency.
// ═══════════════════════════════════════════════════════════

const CACHE_NAME = 'smart-cafe-v1';
const STATIC_ASSETS = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // API calls — network first
  if (url.pathname.startsWith('/api')) {
    e.respondWith(
      fetch(e.request).catch(() =>
        new Response(JSON.stringify({ message: 'You are offline.' }), {
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    return;
  }

  // Static — cache first
  e.respondWith(
    caches.match(e.request).then(
      (cached) => cached || fetch(e.request).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      })
    )
  );
});

// Push notification received
self.addEventListener('push', (e) => {
  const data = e.data ? e.data.json() : {};
  e.waitUntil(
    self.registration.showNotification(data.title || 'Smart Café', {
      body:    data.body || 'You have a new notification.',
      icon:    data.icon || '/icon-192.png',
      badge:   '/icon-192.png',
      vibrate: [200, 100, 200],
    })
  );
});

// Notification click — focus or open app
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    clients.matchAll({ type: 'window' }).then((list) => {
      for (const client of list) {
        if (client.url === '/' && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('/');
    })
  );
});
