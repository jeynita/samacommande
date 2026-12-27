const SHELL = 'sama-shell-v1'
const DATA = 'sama-data'
const OFFLINE = 'Tu es hors ligne. R\u00e9essaie quand le r\u00e9seau revient.'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL)
    const page = await fetch('/', { cache: 'reload' })
    const html = await page.clone().text()
    await cache.put('/', page)
    const files = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1])
    await Promise.all(files.map((file) => cache.add(file).catch(() => {})))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

async function network(request, name, key = request) {
  const cache = await caches.open(name)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(key, response.clone())
    return response
  } catch (error) {
    const saved = await cache.match(key)
    if (saved) return saved
    throw error
  }
}

// Une copie par compte : sans le bon jeton, rien n'est rendu
async function privateData(request) {
  const token = request.headers.get('Authorization') || ''
  const url = new URL(request.url)
  url.searchParams.set('compte', token.slice(-24))
  return network(request, DATA, url.href)
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (url.origin !== location.origin) return

  if (url.pathname.startsWith('/api/')) {
    if (request.method !== 'GET') {
      if (url.pathname.startsWith('/api/auth/')) event.waitUntil(caches.delete(DATA))
      event.respondWith(fetch(request).catch(() => new Response(
        JSON.stringify({ message: OFFLINE }),
        { status: 503, headers: { 'Content-Type': 'application/json' } },
      )))
    } else if (url.pathname.startsWith('/api/admin/')) {
      return
    } else if (url.pathname.startsWith('/api/photos/')) {
      event.respondWith(network(request, SHELL))
    } else if (request.headers.get('Authorization')) {
      event.respondWith(privateData(request))
    }
    return
  }

  if (request.method !== 'GET') return
  if (request.mode === 'navigate') {
    event.respondWith(network(request, SHELL, '/'))
  } else if (url.pathname.startsWith('/assets/')) {
    event.respondWith(caches.match(request).then((saved) => saved || network(request, SHELL)))
  } else if (/\.(png|jpg|svg|webmanifest)$/.test(url.pathname)) {
    event.respondWith(network(request, SHELL))
  }
})

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {}
  event.waitUntil(self.registration.showNotification(data.title || 'SamaCommande', {
    body: data.body,
    icon: '/icon-192.png',
  }))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) =>
    list.length ? list[0].focus() : self.clients.openWindow('/')))
})