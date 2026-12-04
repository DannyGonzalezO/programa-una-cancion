import type { RunResult, VizResult } from './types'

let worker: Worker | null = null
let seq = 0
const pending = new Map<number, { ok: (r: never) => void; fail: (e: Error) => void }>()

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
      pending.get(id)?.ok(result as never)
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

function send<T>(code: string, kind: 'run' | 'viz'): Promise<T> {
  return new Promise((ok, fail) => {
    const id = ++seq
    pending.set(id, { ok: ok as (r: never) => void, fail })
    getWorker().postMessage({ id, code, kind })
  })
}

export const runCode = (code: string) => send<RunResult>(code, 'run')
export const runVisualizer = (code: string) => send<VizResult>(code, 'viz')
