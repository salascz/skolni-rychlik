// Service worker: saves the whole game, sounds included, so it also opens without a connection.
// The game is served from the cache first. A new release downloads in the background and
// shows up when it is ready. VERSION is written by `just stamp`; do not edit it by hand.

const VERSION = "2731b0e0e7";
const CACHE = `rychlik-${VERSION}`;
const SHELL = [
  "./",
  "index.html",
  "hlas-cs.json",
  "hlas-en.json",
  "manifest.webmanifest",
  "fonts/nunito-latin.woff2",
  "fonts/nunito-latin-ext.woff2",
  "fonts/baloo-2-latin.woff2",
  "fonts/baloo-2-latin-ext.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  // "reload" skips the browser's own cache, which could still hold the previous release.
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      // Other apps on the same github.io address have caches too: delete only our own.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("rychlik-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then((c) => c.match(event.request, { ignoreSearch: true }))
      .then((hit) => hit || fetch(event.request)),
  );
});
