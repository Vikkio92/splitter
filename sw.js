// Offline support, and a fast start on poor restaurant wifi: the app's files come from this phone's copy straight away.
// Every change to the app gives this file a new CACHE version, so the phone fetches the new set as soon as it's
// published (in the background), and the next launch opens it. Only the app's own files and the Firebase SDK
// (whose address has its version in it) are kept; live database traffic is left alone.
const CACHE = "splitter-v197";
const ASSETS = ["./", "./firebase-config.js", "./manifest.json", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./mark.png",
  // the shared VittyVerse stylesheet, script and QR code libraries (for an offline bill) (same site, in ../shared)
  "./shared/vittyverse.css", "./shared/vittyverse.js", "./shared/vendor/qrcode.js", "./shared/vendor/jsQR.js"];

self.addEventListener("install", (e) => {
  // "reload" skips the browser's own copy (GitHub Pages lets it keep one for 10 minutes), so a new version is stored whole
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      // all VittyVerse apps share one site (and so one cache storage): only clear Splitter's own old caches
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("splitter-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.origin !== location.origin && url.hostname !== "www.gstatic.com") return;
  if (url.pathname.includes("/recaptcha/")) return;   // let reCAPTCHA talk to Google directly

  e.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok && (url.origin === location.origin || url.pathname.startsWith("/firebasejs/"))) cache.put(e.request, res.clone());
        return res;
      }))
    )
  );
});
