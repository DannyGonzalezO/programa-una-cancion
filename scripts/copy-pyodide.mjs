// Copia los archivos de Pyodide desde node_modules a public/pyodide (se sirven localmente).
import { cpSync, mkdirSync, existsSync } from 'node:fs'
const files = ['pyodide.asm.wasm', 'pyodide.asm.mjs', 'pyodide.mjs', 'python_stdlib.zip', 'pyodide-lock.json']
mkdirSync('public/pyodide', { recursive: true })
for (const f of files) {
  if (!existsSync(`node_modules/pyodide/${f}`)) throw new Error(`Falta node_modules/pyodide/${f}`)
  cpSync(`node_modules/pyodide/${f}`, `public/pyodide/${f}`)
}
console.log('Pyodide copiado a public/pyodide')
