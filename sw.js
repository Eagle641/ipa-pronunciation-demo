/* مِعيار — service worker
   الصفحة نفسها: من الشبكة الأول (عشان أي نسخة جديدة توصل فورًا)، ولو مفيش نت من الكاش.
   الملفات الكبيرة (الصوت والأيقونات): من الكاش مع تحديث في الخلفية. */
const CACHE = 'miyar-en-v5';
const SHELL = ['./english.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png', './voice.ogg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  const isDoc = req.mode === 'navigate' || /english\.html$|\/$/.test(u.pathname);
  if (isDoc) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./english.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./english.html', { ignoreSearch: true }))
    );
    return;
  }
  if (!/manifest\.webmanifest$|icon-\d+\.png$|icon-maskable\.png$|voice\.ogg$/.test(u.pathname)) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
