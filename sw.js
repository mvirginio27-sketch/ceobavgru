// Service Worker BAVGRU v2 - Limpa cache antigo e busca sempre a versão ao vivo na nuvem
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        const tinhaCacheAntigo = keys.length > 0;
        if (tinhaCacheAntigo) {
            await Promise.all(keys.map(key => caches.delete(key)));
        }
        await self.clients.claim();
        if (tinhaCacheAntigo) {
            const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            for (const client of clientsList) {
                try {
                    await client.navigate(client.url);
                } catch (e) {}
            }
        }
    })());
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    event.respondWith(
        fetch(event.request).catch(() => caches.match(event.request))
    );
});
