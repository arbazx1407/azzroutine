/* Azz Routine offline service worker — v23: cache-first + quota-safe + honest errors */
var C = "azzroutine-v23";
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(C).then(function (c) {
    return c.addAll(["./", "index.html", "manifest.webmanifest", "icon-192.png"]);
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function storeCache(req, res) {
  /* quota-safe: if storage is full, skip caching — NEVER fail the request */
  try {
    caches.open(C).then(function (c) {
      c.put(req, res.clone()).catch(function () {});
    }).catch(function () {});
  } catch (x) {}
}
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") {
    /* network-first for pages: never serve a stale broken shell */
    e.respondWith(
      fetch(e.request).then(function (r) {
        if (r && r.ok) storeCache(e.request, r);
        return r;
      }).catch(function () {
        return caches.match(e.request).then(function (h) { return h || caches.match("index.html"); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) {
        /* stale-while-revalidate: serve fast, refresh in background */
        fetch(e.request).then(function (r) {
          if (r && r.ok) storeCache(e.request, r);
        }).catch(function () {});
        return hit;
      }
      return fetch(e.request).then(function (r) {
        if (r && r.ok) storeCache(e.request, r);
        return r;
      }).catch(function () {
        /* honest failure: page sees a 503, not a fake HTML shell */
        return new Response("offline", { status: 503, statusText: "offline" });
      });
    })
  );
});
