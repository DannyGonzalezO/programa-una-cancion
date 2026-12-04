// Prueba el preludio de Python con Pyodide en Node (sin navegador).
import { loadPyodide } from 'pyodide'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const py = await loadPyodide()
await py.runPythonAsync(readFileSync('src/engine/prelude.py', 'utf8'))
const run = (code) => { py.globals.set('_src', code); return JSON.parse(py.runPython('run_student_code(_src)')) }

let r = run('la = 69\nplayNote(la, 0.5)\nfor i in range(2):\n    playNote(72, 1)\nrest(1)\nplayNote([60, 64, 67], 2)')
assert.equal(r.ok, true)
assert.equal(r.events.length, 4)
assert.equal(r.events[0].name, 'la')
assert.equal(r.events[0].line, 2)
assert.deepEqual(r.events[1].start, 0.5)
assert.equal(r.events[3].start, 3.5)
assert.deepEqual(r.events[3].pitches, [60, 64, 67])
assert.equal(r.totalBeats, 5.5)

r = run('playNote(60, 1)\nplayNote(200, 1)')
assert.equal(r.ok, false)
assert.equal(r.error.line, 2)
assert.equal(r.events.length, 1)

r = run('playNote(60,')
assert.equal(r.ok, false)
assert.equal(r.error.type, 'SyntaxError')

console.log('engine OK')
