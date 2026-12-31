// Worker: carga Pyodide una vez y ejecuta código de estudiantes sin bloquear la UI.
// Los archivos de Pyodide se sirven localmente desde /pyodide/ (ver scripts/copy-pyodide.mjs).
import { loadPyodide, type PyodideInterface } from 'pyodide'
import prelude from './prelude.py?raw'
import type { ProbeResult, RunOpts, RunResult, VizResult } from './types'

const INDEX_URL = new URL(`${import.meta.env.BASE_URL}pyodide/`, self.location.origin).href
const post = (m: unknown) => (self as unknown as Worker).postMessage(m)

let pyodide: PyodideInterface | null = null
const ready = (async () => {
  pyodide = await loadPyodide({ indexURL: INDEX_URL })
  await pyodide.runPythonAsync(prelude)
})()
ready.catch((err) => post({ id: -1, loadError: String(err) }))

self.onmessage = async (e: MessageEvent<{ id: number; code: string; kind?: 'run' | 'viz' | 'probe' | 'llamar'; expr?: string; opts?: RunOpts }>) => {
  const { id, code, kind = 'run', expr = '', opts = {} } = e.data
  try {
    await ready
    pyodide!.globals.set('_src', code)
    pyodide!.globals.set('_ayudas', opts.ayudas !== false)
    pyodide!.globals.set('_extras', JSON.stringify(opts.extras ?? []))
    pyodide!.globals.set('_expr', expr)
    const call = kind === 'viz' ? 'run_visualizer(_src)' : kind === 'llamar' ? 'run_llamada(_src, _expr, _ayudas, _extras_t())' : kind === 'probe' ? 'run_probe(_src, _expr, _ayudas, _extras_t())' : 'run_student_code(_src, _ayudas, _extras_t())'
    const result: RunResult | VizResult | ProbeResult = JSON.parse(pyodide!.runPython(`import json as _json\n_extras_t = lambda: tuple(_json.loads(_extras))\n${call}`) as string)
    post({ id, result })
  } catch (err) {
    post({ id, loadError: String(err) })
  }
}
