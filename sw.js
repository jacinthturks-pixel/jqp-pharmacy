const CACHE = 'jqp-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});

self.addEventListener('push', e => {
  const data = e.data ? e.data.json() : { title: 'Juliquines Pharmacy', body: 'New store alert!' };
  e.waitUntil(
    self.registration.showNotification(data.title || 'Juliquines Pharmacy', {
      body: data.body || 'Tap to view update.',
      icon: './icon-512.png',
      badge: './icon-192.png',
      data: { url: data.url || './admin-app.html' }
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = e.notification.data?.url || './';
  e.waitUntil(clients.openWindow(target));
});
