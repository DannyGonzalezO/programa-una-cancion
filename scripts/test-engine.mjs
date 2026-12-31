// Prueba el preludio de Python con Pyodide en Node (sin navegador).
import { loadPyodide } from 'pyodide'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const py = await loadPyodide()
await py.runPythonAsync(readFileSync('src/engine/prelude.py', 'utf8'))
const run = (code) => { py.globals.set('_src', code); return JSON.parse(py.runPython('run_student_code(_src)')) }

let r = run('la = 69\nplay(la, 0.5)\nfor i in range(2):\n    play(72, 1)\nrest(1)\nplay([60, 64, 67], 2)')
assert.equal(r.ok, true)
assert.equal(r.events.length, 4)
assert.equal(r.events[0].name, 'la')
assert.equal(r.events[0].line, 2)
assert.deepEqual(r.events[1].start, 0.5)
assert.equal(r.events[3].start, 3.5)
assert.deepEqual(r.events[3].pitches, [60, 64, 67])
assert.equal(r.totalBeats, 5.5)

r = run('play(60, 1)\nplay(200, 1)')
assert.equal(r.ok, false)
assert.equal(r.error.line, 2)
assert.equal(r.events.length, 1)

r = run('play(60,')
assert.equal(r.ok, false)
assert.equal(r.error.type, 'SyntaxError')

// Nombres de variables: la variable de bucle se resuelve al nombre real del valor
r = run('Am = [57, 60, 64]\nF = [53, 57, 60]\nfor acorde in [Am, F]:\n    play(acorde, 4)')
assert.deepEqual(r.events.map((e) => e.name), ['Am', 'F'])

r = run('mi = 76\ndo = 72\nfor nota in [mi, do]:\n    play(nota, 1)')
assert.deepEqual(r.events.map((e) => e.name), ['mi', 'do'])

r = run('la = 69\nfor i in range(2):\n    play(la, 1)\nfor n in [1, 2]:\n    play(60, n)')
assert.deepEqual(r.events.map((e) => e.name), ['la', 'la', null, null]) // un nombre directo se conserva; literales no tienen nombre

r = run('for x in [60, 62]:\n    play(x, 1)')
assert.deepEqual(r.events.map((e) => e.name), ['x', 'x']) // sin otra variable con ese valor, queda el de la variable de bucle

r = run('def toca(n):\n    play(n, 1)\nmi = 76\ntoca(mi)')
assert.equal(r.events[0].name, 'mi')

// --- Visualizador ---
const viz = (code) => { py.globals.set('_src', code); return JSON.parse(py.runPython('run_visualizer(_src)')) }
let v = viz('resaltar(escala_menor(69), "amarillo")\nresaltar(69, "rosa")')
assert.equal(v.ok, true)
assert.deepEqual(v.marks.slice(0, 3), [{ pitch: 69, color: 'amarillo' }, { pitch: 71, color: 'amarillo' }, { pitch: 72, color: 'amarillo' }])
assert.deepEqual(v.marks.at(-1), { pitch: 69, color: 'rosa' })
v = viz('# sin escala definida\n')
assert.deepEqual(v.marks, []) // sin resaltar nada, no se destaca nada
v = viz('resaltar(acorde_menor(69), "verde")')
assert.deepEqual(v.marks.map((m) => m.pitch), [69, 72, 76])
v = viz('resaltar(60, "azul")')
assert.equal(v.ok, false); assert.equal(v.error.line, 1); assert.match(v.error.message, /rosa/)
v = viz('x = 1\nresaltar(200)')
assert.equal(v.ok, false); assert.equal(v.error.line, 2)
v = viz('play(60, 1)')
assert.equal(v.ok, false); assert.equal(v.error.type, 'NameError') // en el visualizador no se toca
// ayudas también en las celdas normales
r = run('Am = acorde_menor(57)\nplay(Am, 2)\nfor n in escala_mayor(60):\n    play(n, 0.5)')
assert.deepEqual(r.events[0].pitches, [57, 60, 64]); assert.equal(r.events[0].name, 'Am'); assert.equal(r.events.length, 8)
assert.deepEqual(r.events.slice(1).map((e) => e.pitches[0]), [60, 62, 64, 65, 67, 69, 71])

console.log('engine OK')
// el nombre antiguo (playNote) sigue funcionando en proyectos ya guardados
r = run('la = 69\nplayNote(la, 1)\nplay(60, 1)')
assert.equal(r.ok, true); assert.equal(r.events.length, 2); assert.equal(r.events[0].name, 'la')
console.log('alias OK')

// --- salida de print, ayudas opcionales, funciones incluidas y revisión con entradas conocidas ---
const run2 = (code, ayudas, extras = []) => { py.globals.set('_src', code); py.globals.set('_ay', ayudas); py.globals.set('_ex', JSON.stringify(extras)); return JSON.parse(py.runPython('run_student_code(_src, _ay, tuple(__import__("json").loads(_ex)))')) }
r = run2('print("hola", 3)\nplay(60, 1)', true)
assert.equal(r.output, 'hola 3\n')
r = run2('x = escala_mayor(60)', false)
assert.equal(r.ok, false); assert.equal(r.error.type, 'NameError') // sin ayudas, el estudiante define las suyas
r = run2('def escala_mayor(r):\n    return [r]\nprint(escala_mayor(60))', false)
assert.equal(r.output, '[60]\n')
r = run2('crear_modulo_musical(60, "mayor")', false, ['crear_modulo_musical'])
assert.equal(r.ok, true); assert.match(r.output, /acorde_vii_dis = \[71, 74, 77\]/); assert.match(r.output, /escala_mayor = \[60, 62, 64, 65, 67, 69, 71\]/)
r = run2('crear_modulo_musical(60, "mayor")', false)
assert.equal(r.ok, false); assert.equal(r.error.type, 'NameError')
r = run2('guia_de_acordes(57, "menor")', false, ['guia_de_acordes'])
assert.match(r.output, /Grado i -> forma un acorde Menor sobre La \(fundamental 57\)/)
r = run2('crear_modulo_musical(60, "raro")', false, ['crear_modulo_musical'])
assert.equal(r.ok, false); assert.equal(r.error.type, 'ValueError')
const probe = (code, expr, ayudas = false) => { py.globals.set('_src', code); py.globals.set('_ex', expr); py.globals.set('_ay', ayudas); return JSON.parse(py.runPython('run_probe(_src, _ex, _ay)')) }
let pr = probe('def acorde_mayor(p):\n    return [p, p + 4, p + 7]', 'acorde_mayor(60)')
assert.deepEqual(pr, { ok: true, value: [60, 64, 67] })
pr = probe('x = 1', 'acorde_mayor(60)'); assert.equal(pr.ok, false); assert.equal(pr.error.type, 'NameError')
console.log('clases OK')

// --- listas en vivo y módulo musical (clase 4) ---
r = run('m = [60, 62, 64]\nd = [1, 0.5, 2]\nfor n in m:\n    play(n, 1)\nfor i in range(len(m)):\n    play(m[i], d[i])\nplay(m[-1], 1)')
assert.equal(r.ok, true, JSON.stringify(r.error))
assert.deepEqual(r.events.slice(0, 3).map((e) => e.src), [0, 1, 2].map((index) => [{ list: 'm', index }]))
assert.deepEqual(r.events[4].src, [{ list: 'm', index: 1 }, { list: 'd', index: 1 }])
assert.deepEqual(r.events[6].src, [{ list: 'm', index: 2 }])
r = run('a = [60]\na.append(62)\na[0] = 72\nb = ["x", [1, 2]]')
assert.deepEqual(r.listas, [{ name: 'a', values: [72, 62] }, { name: 'b', values: ['x', [1, 2]] }])
r = run('a = [60]\nfor n in a:\n    a.append(n)')
assert.equal(r.ok, false); assert.match(r.error.message, /no termina/); assert.equal(r.error.line, 2)
r = run('a = []\na.append(a)'); assert.equal(r.ok, true)
r = run('for n in nada:\n    play(n, 1)'); assert.equal(r.error.type, 'NameError'); assert.equal(r.error.line, 1)
const mod = (code, t, tipo) => run2(code, false, [`modulo:${t}:${tipo}`])
const cancion = 'play(escala[0], 1)\nplay(escala[14], 1)\nfor g in ["I", "vi", "vii°"]:\n    play(acorde(g), 4)'
r = mod(cancion, 60, 'mayor')
assert.equal(r.ok, true, JSON.stringify(r.error))
assert.deepEqual(r.events.map((e) => e.pitches), [[60], [84], [48, 52, 55], [57, 60, 64], [59, 62, 65]])
assert.deepEqual(r.events.slice(2).map((e) => e.name), ['I', 'vi', 'vii°']); assert.deepEqual(r.listas, [])
r = mod(cancion, 57, 'menor')
assert.deepEqual(r.events.map((e) => e.pitches), [[57], [81], [45, 48, 52], [53, 57, 60], [55, 59, 62]])
assert.deepEqual(r.events.slice(2).map((e) => e.name), ['i', 'VI', 'VII'])
r = mod('play(acorde("X"), 1)', 60, 'mayor'); assert.equal(r.ok, false); assert.match(r.error.message, /romano/)
console.log('clase 4 OK')

// --- funciones como máquinas y módulo propio (clase 5) ---
const REC = 'acorde_mayor = [0, 4, 7]\nacorde_menor = [0, 3, 7]\nacorde_dis = [0, 3, 6]\nescala_mayor = [2, 2, 1, 2, 2, 2]\nescala_menor = [2, 1, 2, 2, 1, 2]\n'
const FAC = 'def acorde(fundamental, tipo):\n    notas = []\n    for d in tipo:\n        notas.append(fundamental + d)\n    return notas\n'
const FES = 'def escala(fundamental, tipo):\n    nota = fundamental\n    notas = [nota]\n    for salto in tipo:\n        nota = nota + salto\n        notas.append(nota)\n    return notas\n'
const LIB = REC + FAC + FES + 'def eco(m):\n    r = []\n    for n in m:\n        r.append(n)\n        r.append(n)\n    return r\ndef frase():\n    play(60, 1)\n    play(62, 1)\nplay(acorde(60, acorde_mayor), 2)\n'
const llamar = (code, expr) => { py.globals.set('_src', code); py.globals.set('_ex', expr); return JSON.parse(py.runPython('run_llamada(_src, _ex, False)')) }
r = run2(LIB, false)
assert.deepEqual(r.funciones[0], { name: 'acorde', params: [{ name: 'fundamental', lista: false }, { name: 'tipo', lista: true }] })
r = llamar(LIB, 'escala(60, escala_menor)'); assert.deepEqual(r.value, [60, 62, 63, 65, 67, 68, 70]); assert.deepEqual(r.events, [])
r = llamar(LIB, 'frase()'); assert.equal(r.nada, true); assert.equal(r.events.length, 2)
r = llamar(LIB, 'acorde(60, nada)'); assert.equal(r.ok, false)
for (const [t, tipo] of [[60, 'mayor'], [57, 'menor']]) {
  r = run2(LIB, false, [`propio:${t}:${tipo}`])
  const ref = run2('play(escala, 1)\nfor g in ["I","II","III","IV","V","VI","VII"]:\n    play(acorde(g), 1)', false, [`modulo:${t}:${tipo}`])
  assert.deepEqual(r.propio.escala, ref.events[0].pitches); assert.deepEqual(r.propio.acordes, ref.events.slice(1).map((e) => e.pitches))
}
r = run2('for n in eco([mi_escala[0], mi_escala[2]]):\n    play(n, 1)\nplay(mi_acorde("V"), 4)\nfrase()', false, ['biblio:' + LIB, 'propio:60:mayor'])
assert.equal(r.ok, true, JSON.stringify(r.error))
assert.deepEqual(r.events.map((e) => e.pitches), [[60], [60], [64], [64], [55, 59, 62], [60], [62]])
assert.deepEqual(r.events.slice(4).map((e) => [e.line, e.start]), [[3, 4], [4, 8], [4, 9]]); assert.deepEqual(r.funciones, []); assert.deepEqual(r.listas, [])
r = run2(REC + FAC, false, ['propio:60:mayor']); assert.equal(r.propio.escala, null); assert.equal(r.propio.acordes.length, 7)
r = run2('play(60, 1)', false, ['biblio:def x(:']); assert.equal(r.ok, false); assert.match(r.error.message, /Mis funciones/)
r = run2(REC + FES.replace('    return notas\n', ''), false, ['propio:60:mayor']); assert.match(r.propio.errorEscala, /7 notas/)
console.log('clase 5 OK')
