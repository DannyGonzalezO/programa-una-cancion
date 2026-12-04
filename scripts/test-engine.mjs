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

// Nombres de variables: la variable de bucle se resuelve al nombre real del valor
r = run('Am = [57, 60, 64]\nF = [53, 57, 60]\nfor acorde in [Am, F]:\n    playNote(acorde, 4)')
assert.deepEqual(r.events.map((e) => e.name), ['Am', 'F'])

r = run('mi = 76\ndo = 72\nfor nota in [mi, do]:\n    playNote(nota, 1)')
assert.deepEqual(r.events.map((e) => e.name), ['mi', 'do'])

r = run('la = 69\nfor i in range(2):\n    playNote(la, 1)\nfor n in [1, 2]:\n    playNote(60, n)')
assert.deepEqual(r.events.map((e) => e.name), ['la', 'la', null, null]) // un nombre directo se conserva; literales no tienen nombre

r = run('for x in [60, 62]:\n    playNote(x, 1)')
assert.deepEqual(r.events.map((e) => e.name), ['x', 'x']) // sin otra variable con ese valor, queda el de la variable de bucle

r = run('def toca(n):\n    playNote(n, 1)\nmi = 76\ntoca(mi)')
assert.equal(r.events[0].name, 'mi')

console.log('engine OK')
