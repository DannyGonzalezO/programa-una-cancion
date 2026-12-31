import type { LlamadaResult, ProbeResult, RunOpts, RunResult, VizResult } from './types'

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

function send<T>(msg: { code: string; kind: 'run' | 'viz' | 'probe' | 'llamar'; expr?: string; opts?: RunOpts }): Promise<T> {
  return new Promise((ok, fail) => {
    const id = ++seq
    pending.set(id, { ok: ok as (r: never) => void, fail })
    getWorker().postMessage({ id, ...msg })
  })
}

export const runCode = (code: string, opts: RunOpts = {}) => send<RunResult>({ code, kind: 'run', opts })
export const runVisualizer = (code: string) => send<VizResult>({ code, kind: 'viz' })
/** Ejecuta el código y evalúa `expr` (para revisar las funciones del estudiante con entradas conocidas). */
export const runProbe = (code: string, expr: string, opts: RunOpts = {}) => send<ProbeResult>({ code, kind: 'probe', expr, opts })
/** Usa una función del estudiante como «máquina»: `expr` es la llamada, por ejemplo `acorde(60, acorde_mayor)`. */
export const runLlamada = (code: string, expr: string, opts: RunOpts = {}) => send<LlamadaResult>({ code, kind: 'llamar', expr, opts })
