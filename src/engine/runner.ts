import type { RunResult } from './types'

let worker: Worker | null = null
let seq = 0
const pending = new Map<number, (r: RunResult) => void>()

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e) => {
      const { id, result } = e.data
      pending.get(id)?.(result)
      pending.delete(id)
    }
  }
  return worker
}

export function runCode(code: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const id = ++seq
    pending.set(id, resolve)
    getWorker().postMessage({ id, code })
  })
}
