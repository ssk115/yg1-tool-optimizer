const CACHE_NAME = "yg1-tool-optimizer-pwa-v4";
const HUB_URL = "./index.html";

const PRECACHE_ASSETS = [
    "./index.html",
    "./%EC%97%94%EB%93%9C%EB%B0%80%20%EC%B5%9C%EC%A0%81%ED%99%94%20%EC%86%94%EB%A3%A8%EC%85%98.html",
    "./%ED%83%AD%20%EC%B5%9C%EC%A0%81%ED%99%94%20%EC%86%94%EB%A3%A8%EC%85%98.html",
    "./manifest.json",
    "./sw.js",
    "./catalog-viewer.js",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const req = event.request;
    if (req.method !== "GET") return;

    const url = new URL(req.url);
    if (url.pathname.toLowerCase().endsWith(".pdf")) return;

    event.respondWith(
        caches.match(req).then(cached => {
            if (cached) return cached;
            return fetch(req).then(res => {
                if (res && res.status === 200 && url.origin === self.location.origin) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
                }
                return res;
            }).catch(() => {
                if (req.mode === "navigate") {
                    return caches.match(HUB_URL);
                }
            });
        })
    );
});
