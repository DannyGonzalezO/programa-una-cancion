// Registro del service worker y estado de la descarga para trabajar sin internet.
import { useCallback, useEffect, useState } from 'react'

export type OfflineState =
  | { kind: 'dev' }
  | { kind: 'unsupported' }
  | { kind: 'checking' }
  | { kind: 'installing'; done: number; total: number }
  | { kind: 'ready' }
  | { kind: 'error'; message: string }

const BASE = import.meta.env.BASE_URL

async function verify(set: (s: OfflineState) => void, reg: ServiceWorkerRegistration) {
  try {
    const res = await fetch(`${BASE}precache-manifest.json`, { cache: 'no-store' })
    const { version, files } = (await res.json()) as { version: string; files: string[] }
    const cache = await caches.open(`ptm-${version}`)
    if ((await cache.keys()).length >= files.length) return set({ kind: 'ready' })
    // La versión más nueva aún no está descargada: si se está instalando, el progreso llega por mensajes.
    if (reg.installing || reg.waiting) return set({ kind: 'installing', done: 0, total: files.length })
    set({ kind: 'error', message: 'La descarga no se completó' })
  } catch {
    // Sin conexión y sin poder leer el manifiesto: vale cualquier descarga previa.
    const names = (await caches.keys()).filter((k) => k.startsWith('ptm-'))
    set(names.length ? { kind: 'ready' } : { kind: 'error', message: 'Sin conexión y sin descarga previa' })
  }
}

function start(set: (s: OfflineState) => void): () => void {
  if (!import.meta.env.PROD) { set({ kind: 'dev' }); return () => {} }
  if (!('serviceWorker' in navigator)) { set({ kind: 'unsupported' }); return () => {} }
  set({ kind: 'checking' })
  const onMessage = (e: MessageEvent) => {
    const d = e.data
    if (d?.type === 'ptm-progress') set({ kind: 'installing', done: d.done, total: d.total })
    else if (d?.type === 'ptm-ready') set({ kind: 'ready' })
    else if (d?.type === 'ptm-error') set({ kind: 'error', message: d.message })
  }
  navigator.serviceWorker.addEventListener('message', onMessage)
  navigator.serviceWorker.register(`${BASE}sw.js`, { scope: BASE })
    .then((reg) => verify(set, reg))
    .catch((err) => set({ kind: 'error', message: String(err) }))
  return () => navigator.serviceWorker.removeEventListener('message', onMessage)
}

export function useOffline() {
  const [state, setState] = useState<OfflineState>({ kind: 'checking' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => start(setState), [attempt])
  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { state, retry }
}
