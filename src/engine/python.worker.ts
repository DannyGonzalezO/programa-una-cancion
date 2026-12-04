// Worker: carga Pyodide una vez y ejecuta código de estudiantes sin bloquear la UI.
import { loadPyodide, type PyodideInterface } from 'pyodide'
import prelude from './prelude.py?raw'
import type { RunResult } from './types'

const INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
let pyodide: PyodideInterface | null = null

async function init() {
  pyodide = await loadPyodide({ indexURL: INDEX_URL })
  await pyodide.runPythonAsync(prelude)
}
const ready = init()

self.onmessage = async (e: MessageEvent<{ id: number; code: string }>) => {
  await ready
  const { id, code } = e.data
  pyodide!.globals.set('_src', code)
  const json = pyodide!.runPython('run_student_code(_src)') as string
  const result: RunResult = JSON.parse(json)
  ;(self as unknown as Worker).postMessage({ id, result })
}
;(self as unknown as Worker).postMessage({ id: -1, result: null }) // señal de carga iniciada
