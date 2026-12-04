import type { RunResult } from './types'

let worker: Worker | null = null
let seq = 0
const pending = new Map<number, { ok: (r: RunResult) => void; fail: (e: Error) => void }>()

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e) => {
      const { id, result, loadError } = e.data
      if (loadError) {
        const err = new Error(`No se pudo cargar Python: ${loadError}`)
        pending.forEach((p) => p.fail(err))
        pending.clear()
        worker?.terminate()
        worker = null // permite reintentar
        return
      }
      pending.get(id)?.ok(result)
      pending.delete(id)
    }
    worker.onerror = (e) => {
      const err = new Error(`Error del worker: ${e.message}`)
      pending.forEach((p) => p.fail(err))
      pending.clear()
      worker = null
    }
  }
  return worker
}

export function runCode(code: string): Promise<RunResult> {
  return new Promise((ok, fail) => {
    const id = ++seq
    pending.set(id, { ok, fail })
    getWorker().postMessage({ id, code })
  })
}
