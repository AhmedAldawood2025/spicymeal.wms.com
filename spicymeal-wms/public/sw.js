/* SpicyMeal ERP — service worker. Its only job is to make the system installable as a phone app
   and to open instantly: the screens (not the data) are kept on the phone. Data always comes
   from the server — nothing under /api is ever stored here. */
const CACHE = 'wms-shell-v21';
const SHELL = ['/', '/styles.css', '/i18n.js', '/ui.js', '/xlsx.js', '/xlsxread.js', '/finance.js', '/maintenance.js', '/admin.js', '/purchasing.js', '/branchstock.js', '/factory.js', '/owner.js', '/recurring.js', '/bank.js', '/payreports.js', '/ledger.js', '/bookkeeping.js', '/tables.js', '/charts.js', '/staff.js', '/schedules.js', '/scan.js', '/comms.js', '/help.js', '/deck.js', '/app.js', '/logo.png', '/icon-192.png', '/fonts/inter-latin-wght.woff2', '/fonts/cairo-arabic-wght.woff2'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return; // straight to the server
  // Newest version first; the stored copy is only used when the server cannot be reached.
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(e.request).then((hit) => hit || (e.request.mode === 'navigate' ? caches.match('/') : Response.error()))));
});
