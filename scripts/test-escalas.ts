// La teoría está dos veces (panel en TypeScript, código en Python): revisa que las 24 tonalidades coincidan.
import { loadPyodide } from 'pyodide'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { acordesDelModulo, notasDelModulo, revisarEscala, tonicaMidi, DO_MAYOR } from '../src/course/escalas'
void (async () => {
  const py = await loadPyodide()
  await py.runPythonAsync(readFileSync('src/engine/prelude.py', 'utf8'))
  for (let tonica = 0; tonica < 12; tonica++) for (const tipo of ['mayor', 'menor'] as const) {
    const m = { tonica, tipo }
    py.globals.set('_ex', JSON.stringify([`modulo:${tonicaMidi(m)}:${tipo}`]))
    py.globals.set('_src', 'play(escala, 1)\nfor g in ["I","II","III","IV","V","VI","VII"]:\n    play(acorde(g), 1)')
    const r = JSON.parse(py.runPython('run_student_code(_src, False, tuple(json.loads(_ex)))') as string)
    assert.deepEqual(r.events[0].pitches, notasDelModulo(m))
    assert.deepEqual(r.events.slice(1).map((e: { pitches: number[]; name: string }) => [e.name, e.pitches]), acordesDelModulo(m).map((a) => [a.grado, a.notas]))
    for (const a of acordesDelModulo(m)) assert.deepEqual([a.notas[1] - a.notas[0], a.notas[2] - a.notas[0]], { mayor: [4, 7], menor: [3, 7], dis: [3, 6] }[a.tipo])
  }
  assert.equal(revisarEscala(DO_MAYOR, DO_MAYOR).ok, true)
  assert.equal(revisarEscala([...DO_MAYOR, 72], DO_MAYOR).ok, true)
  assert.match(revisarEscala([60, 62, 64, 66], DO_MAYOR).hint!, /salto número 3.*semitono/)
  assert.equal(revisarEscala([], DO_MAYOR).ok, false)
  console.log('escalas OK (24 tonalidades)')
})()
