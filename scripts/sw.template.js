// Service worker de Programa una canción (generado en el build por scripts/make-sw.mjs).
// Descarga todo el sitio al instalarse y lo sirve desde la caché, para trabajar sin internet.
const VERSION = '__VERSION__'
const CACHE = 'ptm-' + VERSION
const SCOPE = self.registration.scope
const url = (f) => new URL(f, SCOPE).href

async function broadcast(msg) {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(msg)
}

async function precache() {
  const res = await fetch(url('precache-manifest.json'), { cache: 'no-store' })
  const { files } = await res.json()
  const cache = await caches.open(CACHE)
  const total = files.length
  let done = 0
  await broadcast({ type: 'ptm-progress', done, total, version: VERSION })
  const queue = files.slice()
  const worker = async () => {
    for (let f = queue.shift(); f !== undefined; f = queue.shift()) {
      const r = await fetch(url(f), { cache: 'reload' })
      if (!r.ok) throw new Error(`No se pudo descargar ${f} (${r.status})`)
      await cache.put(url(f), r)
      done++
      await broadcast({ type: 'ptm-progress', done, total, version: VERSION })
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]) // 4 descargas en paralelo
  await broadcast({ type: 'ptm-ready', version: VERSION })
}

self.addEventListener('install', (e) => {
  // No se usa skipWaiting: una versión nueva espera a que se cierren las pestañas,
  // para que una sesión abierta nunca pierda los archivos que necesita.
  e.waitUntil(precache().catch(async (err) => { await caches.delete(CACHE); await broadcast({ type: 'ptm-error', message: String(err) }); throw err }))
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('ptm-') && k !== CACHE) await caches.delete(k)
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true })
    if (hit) return hit
    if (req.mode === 'navigate') {
      const index = await cache.match(url('index.html'))
      if (index) return index
    }
    return fetch(req)
  })())
})
