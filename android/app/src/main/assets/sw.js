const CACHE_NAME = "biblioteca-josi-v3";
const CORE_ASSETS = [
    "./",
    "./index.html",
    "./manifest.json"
];

self.addEventListener("install", (e) => {
    self.skipWaiting();
    e.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            for (const url of CORE_ASSETS) {
                try {
                    await cache.add(url);
                } catch (err) {
                    console.warn("Aviso ao cachear:", url, err);
                }
            }
        })
    );
});

self.addEventListener("activate", (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener("fetch", (e) => {
    if (e.request.method !== "GET") return;

    e.respondWith(
        caches.match(e.request).then((cachedResponse) => {
            if (cachedResponse) return cachedResponse;

            return fetch(e.request).then((networkResponse) => {
                if (networkResponse && (networkResponse.status === 200 || networkResponse.type === "opaque")) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(e.request, responseClone);
                    });
                }
                return networkResponse;
            }).catch(() => cachedResponse);
        })
    );
});