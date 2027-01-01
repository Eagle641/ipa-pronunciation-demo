/* مِعيار — service worker: يخلي التطبيق يفتح من الشاشة الرئيسية بدون نت.
   بيخزن ملفات الواجهة بس. موديل الصوت (٧٠ ميجا) بيتخزن في كاش المتصفح نفسه. */
const CACHE = 'miyar-en-v1';
const SHELL = ['./english.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png', './voice.ogg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (!/english\.html$|manifest\.webmanifest$|icon-\d+\.png$|icon-maskable\.png$|voice\.ogg$|^\/ipa-pronunciation-demo\/$/.test(u.pathname + (u.pathname.endsWith('/') ? '' : ''))) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./english.html')))
  );
});
