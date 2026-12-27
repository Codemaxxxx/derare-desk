/* Derare Desk service worker
   - keeps the app working offline (app files, fonts, pdf.js)
   - serves your private files: requests to _blob/<id> are fetched from Supabase Storage
     with your login token, then kept on this device */
const VERSION = 'desk-v2';
const SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'vendor/supabase.js', 'wp/flower.jpg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
// Built-in pictures that the app refers to by an id
const BUILTIN = { '70ac820053dceaaa3b8f20ae004172ff': 'wp/flower.jpg', 'da2e011acf69f2c57a38d75a519e95c9': 'wp/flower.jpg' };
let auth = null;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('desk-v') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  if (e.data?.type === 'auth') auth = e.data.token ? e.data : null;
});

async function getAuth() {
  if (auth?.token) return auth;
  try {
    const r = await (await caches.open('desk-auth')).match('auth.json');
    const a = r && (await r.json());
    if (a?.token) auth = a;
  } catch {}
  return auth;
}

async function blob(req, id) {
  const store = await caches.open('desk-blobs');
  const hit = await store.match(id);
  if (hit) return hit;
  if (BUILTIN[id]) return (await caches.match(BUILTIN[id])) || fetch(BUILTIN[id]);
  const a = await getAuth();
  if (!a?.token) return new Response('Not signed in', { status: 401 });
  const url = `${a.url}/storage/v1/object/authenticated/assets/${a.uid}/${encodeURIComponent(id)}`;
  let res = await fetch(url, { headers: { Authorization: 'Bearer ' + a.token, apikey: a.anon } }).catch(() => null);
  if (res && res.status === 400 || res && res.status === 401 || res && res.status === 403) {
    auth = null; // token may have been refreshed: read the newest one and try once more
    const b = await getAuth();
    if (b?.token && b.token !== a.token) res = await fetch(url, { headers: { Authorization: 'Bearer ' + b.token, apikey: b.anon } }).catch(() => null);
  }
  if (!res) return new Response('Offline', { status: 503 });
  if (res.ok) {
    const body = await res.blob();
    const out = new Response(body, { headers: { 'content-type': res.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'max-age=31536000' } });
    store.put(id, out.clone()).catch(() => {});
    return out;
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const m = u.origin === location.origin && u.pathname.match(/\/_blob\/([^/?#]+)$/);
  if (m) { e.respondWith(blob(req, decodeURIComponent(m[1]))); return; }
  // Supabase API calls always go to the network
  if (/supabase\.co$/.test(u.hostname)) return;
  // App files: network first, so updates show at once; the saved copy when offline
  if (u.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(s => s.put(req, c)); } return r; })
      .catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())));
    return;
  }
  // Fonts and libraries from CDNs: saved copy first
  if (/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(s => s.put(req, c)); } return r; })));
  }
});
