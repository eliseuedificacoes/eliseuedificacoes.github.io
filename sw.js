/* Guarda o app no celular para abrir mesmo sem sinal na obra.
   Sempre tenta a versão nova da internet primeiro; sem internet, usa a guardada. */
const CACHE = 'orcamentos-es-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  /* login e banco de dados do Firebase passam direto (o próprio Firebase guarda os dados offline) */
  if (/googleapis\.com$|firebaseapp\.com$|google\.com$/.test(u.hostname) && !u.hostname.startsWith('fonts.')) return;
  const mine = u.origin === location.origin;
  const lib = /gstatic\.com$|cdnjs\.cloudflare\.com$|fonts\.googleapis\.com$/.test(u.hostname);
  if (!mine && !lib) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: mine }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
