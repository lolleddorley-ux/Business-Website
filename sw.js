// Bump VERSION whenever you change the site so visitors get the update
const VERSION = 'v2';
const CACHE = 'ikee-empire-' + VERSION;
const PRECACHE = [
  "./",
  "index.html",
  "about.html",
  "services.html",
  "gallery.html",
  "blog.html",
  "contact.html",
  "images.html",
  "offline.html",
  "css/style.css",
  "js/app.js",
  "manifest.json",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "images/hero.jpg",
  "images/gallery-salon.jpg",
  "images/blog-team.jpg",
  "images/images-logos.jpg",
  "images/images-hair1.jpg",
  "images/images-hair2.jpg",
  "images/images-nails.jpg",
  "images/images-makeup.jpg",
  "images/blog-nails.jpg",
  "images/blog-hair.jpg",
  "images/images-bag.jpg",
  "images/images-slipper.jpg",
  "images/gallery-beads.jpg",
  "images/gallery-hair1.jpg",
  "images/gallery-hair2.jpg",
  "images/gallery-nails.jpg",
  "images/gallery-makeup.jpg",
  "images/gallery-bag.jpg",
  "images/gallery-slipper.jpg",
  "images/blog-makeup.jpg",
  "images/blog-beads.jpg",
  "images/blog-salon.jpg"
];

const PLACEHOLDER = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
  '<rect width="100%" height="100%" fill="#f1e6f1"/>' +
  '<text x="50%" y="50%" fill="#5e2b5f" font-family="Arial" font-size="18" text-anchor="middle">Image not saved offline</text></svg>';

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE);
    // add each file separately so one missing file does not break the rest
    await Promise.allSettled(PRECACHE.map(function (url) { return cache.add(url); }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k !== CACHE; })
                          .map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.destination === 'image') {
    event.respondWith(cacheFirst(req));
  } else {
    event.respondWith(staleWhileRevalidate(event, req));
  }
});

// Images: saved copy first, fetch and save if not saved yet
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req);
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    return new Response(PLACEHOLDER, { headers: { 'Content-Type': 'image/svg+xml' } });
  }
}

// Pages, CSS, JS: show the saved copy instantly, refresh it in the background
async function staleWhileRevalidate(event, req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req).then(function (res) {
    if (res.ok) cache.put(req, res.clone());
    return res;
  }).catch(function () { return null; });

  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  const res = await network;
  if (res) return res;
  if (req.mode === 'navigate') return cache.match('offline.html');
  return Response.error();
}
