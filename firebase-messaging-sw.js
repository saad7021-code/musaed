/* Service Worker لتطبيق «مساعد» — منشور تحت /musaed/ ويُسجَّل بالنطاق /musaed/
   1) يستقبل إشعارات Firebase Cloud Messaging والتطبيق مغلق أو الجوال مقفل
   2) الضغط على الإشعار يفتح «مواعيدي»
   3) يحفظ واجهة التطبيق لتفتح بسرعة (PWA) */
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDrNhlbqpDEq--4UQU5fwcI0TrgC7gN0Dg",
  authDomain: "almusaed-ec0d2.firebaseapp.com",
  projectId: "almusaed-ec0d2",
  storageBucket: "almusaed-ec0d2.firebasestorage.app",
  messagingSenderId: "817249868396",
  appId: "1:817249868396:web:0b956601d0bc4f41ea5649"
});
const messaging = firebase.messaging();
const BASE = self.registration.scope;                     // https://saad7021-code.github.io/musaed/
const OPEN_URL = BASE + '#appointments';

function show(d) {
  d = d || {};
  return self.registration.showNotification(d.title || 'مساعد', {
    body: d.body || '',
    icon: BASE + 'icons/icon-192.png',
    badge: BASE + 'icons/badge-72.png',
    tag: d.tag || 'musaed',
    renotify: true,
    dir: 'rtl', lang: 'ar',
    data: { link: (d.link && d.link.startsWith(BASE)) ? d.link : OPEN_URL }
  });
}

// رسائل البيانات القادمة من مرسل GitHub Actions (التطبيق في الخلفية أو مغلق أو الجوال مقفل)
messaging.onBackgroundMessage(payload => show(payload && payload.data));

// الضغط على الإشعار: يركّز نافذة مساعد المفتوحة ويفتح «مواعيدي»، أو يفتحها من جديد
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.link) || OPEN_URL;
  event.waitUntil((async () => {
    const all = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(BASE)) {
        c.postMessage({ type: 'musaed-open', box: 'appointments' });
        return c.focus();
      }
    }
    return clients.openWindow(url);
  })());
});

// PWA: حفظ الواجهة الأساسية، والتحميل من الشبكة أولاً
const CACHE = 'musaed-shell-v36-2026-12-31';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/badge-72.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(p => new URL(p, BASE).href))).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('musaed-shell-') && k !== CACHE) await caches.delete(k);
  await clients.claim();
})()); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(BASE)) return;          // Firebase/Google وغيرها تمر مباشرة
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, {cache:'no-store'}).then(r => { const u=new URL(req.url); if(u.pathname===new URL(BASE).pathname||u.pathname.endsWith('/index.html')){ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(BASE+'index.html',copy)); } return r; })
      .catch(() => caches.match(BASE + 'index.html')));
    return;
  }
  e.respondWith(fetch(req, {cache:'no-store'}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; }).catch(() => caches.match(req)));
});
