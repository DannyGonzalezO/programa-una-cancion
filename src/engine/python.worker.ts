// Worker: carga Pyodide una vez y ejecuta código de estudiantes sin bloquear la UI.
// Los archivos de Pyodide se sirven localmente desde /pyodide/ (ver scripts/copy-pyodide.mjs).
import { loadPyodide, type PyodideInterface } from 'pyodide'
import prelude from './prelude.py?raw'
import type { RunResult, VizResult } from './types'

const INDEX_URL = new URL(`${import.meta.env.BASE_URL}pyodide/`, self.location.origin).href
const post = (m: unknown) => (self as unknown as Worker).postMessage(m)

let pyodide: PyodideInterface | null = null
const ready = (async () => {
  pyodide = await loadPyodide({ indexURL: INDEX_URL })
  await pyodide.runPythonAsync(prelude)
})()
ready.catch((err) => post({ id: -1, loadError: String(err) }))

self.onmessage = async (e: MessageEvent<{ id: number; code: string; kind?: 'run' | 'viz' }>) => {
  const { id, code, kind = 'run' } = e.data
  try {
    await ready
    pyodide!.globals.set('_src', code)
    const fn = kind === 'viz' ? 'run_visualizer' : 'run_student_code'
    const result: RunResult | VizResult = JSON.parse(pyodide!.runPython(`${fn}(_src)`) as string)
    post({ id, result })
  } catch (err) {
    post({ id, loadError: String(err) })
  }
}
