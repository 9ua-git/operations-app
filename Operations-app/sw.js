// Keeps the app screen available offline and shows phone notifications. Data always comes live from the Google Sheet.
const CACHE = 'ops-shell-v10';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'badge-96.png'];
try {
  importScripts('config.js', 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js', 'https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
  firebase.initializeApp(self.FIREBASE);
  firebase.messaging(); // shows notifications that arrive while the app is closed; a tap opens the right screen
} catch (e) {
  // Firebase could not load (no internet when the app was installed): still show plain notifications.
  self.addEventListener('push', ev => {
    let d = {}; try { d = ev.data.json(); } catch (x) {}
    const n = d.notification || d.data || {};
    ev.waitUntil(self.registration.showNotification(n.title || 'Operations', { body: n.body || '', icon: 'icon-192.png' }));
  });
  self.addEventListener('notificationclick', ev => { ev.notification.close(); ev.waitUntil(clients.openWindow('./')); });
}
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // never touch API calls
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
