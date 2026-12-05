// Pruebas de la transcripción (Node ≥ 22.6 con --experimental-strip-types).
import assert from 'node:assert/strict'
import { transcribe } from '../src/engine/transcribe.ts'

const n = (pitch, start, end) => ({ pitch, start, end })

// melodía simple, tocada con pequeños errores de tiempo: se cuantiza a corcheas
let t = transcribe([n(69, 0.04, 0.46), n(72, 0.55, 0.93), n(76, 1.02, 1.97)], 100, 'synth')
assert.deepEqual(t.lines, ['# Grabación · corcheas · 100 bpm', 'playNote(69, 0.5)', 'playNote(72, 0.5)', 'playNote(76, 1)'])
assert.equal(t.count, 3)

// silencios: antes de empezar y entre notas
t = transcribe([n(60, 1.0, 1.5), n(62, 3.0, 3.5)], 90, 'synth')
assert.deepEqual(t.lines.slice(1), ['rest(1)', 'playNote(60, 0.5)', 'rest(1.5)', 'playNote(62, 0.5)'])

// acordes: notas que empiezan juntas
t = transcribe([n(57, 0, 2), n(60, 0.02, 2.05), n(64, 0.05, 2.1)], 100, 'synth')
assert.deepEqual(t.lines.slice(1), ['playNote([57, 60, 64], 2)'])

// una nota larga que se superpone con la siguiente se acorta (código monofónico)
t = transcribe([n(60, 0, 3), n(62, 1, 1.5)], 100, 'synth')
assert.deepEqual(t.lines.slice(1), ['playNote(60, 1)', 'playNote(62, 0.5)'])

// batería: golpes cortos con silencios, golpes simultáneos en una lista
t = transcribe([n(0, 0, 0), n(4, 0, 0), n(2, 1, 1), n(4, 1.5, 1.5)], 100, 'drums')
assert.deepEqual(t.lines.slice(1), ['playNote([0, 4], 0.5)', 'rest(0.5)', 'playNote(2, 0.5)', 'playNote(4, 0.5)'])

// sin notas
t = transcribe([], 100, 'synth')
assert.equal(t.count, 0); assert.equal(t.lines.length, 1); assert.equal(t.repeat, null)

// repeticiones: bloque de 3 líneas repetido 2 veces seguidas (líneas 2-4 y 5-7 de la transcripción)
const bloque = [n(69, 0, 0.5), n(72, 0.5, 1), n(76, 1, 2)]
t = transcribe([...bloque, ...bloque.map((x) => n(x.pitch, x.start + 2, x.end + 2))], 100, 'synth')
assert.deepEqual(t.repeat, { from: 2, to: 4, times: 2 })

// una sola línea repetida 3 veces
t = transcribe([n(60, 0, 1), n(60, 1, 2), n(60, 2, 3)], 100, 'synth')
assert.deepEqual(t.repeat, { from: 2, to: 2, times: 3 })

// sin repeticiones suficientes: no hay sugerencia
t = transcribe([n(60, 0, 1), n(60, 1, 2), n(62, 2, 3)], 100, 'synth')
assert.equal(t.repeat, null)

console.log('transcripción OK')
