import type { Modulo } from '../project/types'

// Misma teoría que `_modulo` en src/engine/prelude.py: si cambia una, cambia la otra (scripts/test-escalas.ts lo revisa).
export const NOMBRES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
export const INTERVALOS = { mayor: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10] }
const GRADOS = { mayor: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'], menor: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'] }

/** Nota MIDI de la tónica: entre 54 y 65, para que ninguna tonalidad quede muy aguda. */
export const tonicaMidi = (m: Modulo) => (m.tonica > 5 ? 48 : 60) + m.tonica
/** Las 15 notas (dos octavas) de la escala elegida: las mismas que `escala` en el código. */
export const notasDelModulo = (m: Modulo) => { const b = INTERVALOS[m.tipo]; return [...b, ...b.map((x) => x + 12), 24].map((x) => tonicaMidi(m) + x) }

export type TipoAcorde = 'mayor' | 'menor' | 'dis'
export function acordesDelModulo(m: Modulo) {
  const e = notasDelModulo(m)
  return GRADOS[m.tipo].map((grado, i) => {
    const notas = [0, 2, 4].map((k) => e[i + k] - 12)
    const tipo: TipoAcorde = grado.endsWith('°') ? 'dis' : grado === grado.toUpperCase() ? 'mayor' : 'menor'
    return { grado, notas, tipo, nombre: `${NOMBRES[notas[0] % 12]} ${tipo === 'dis' ? 'dism.' : tipo}` }
  })
}
export const DO_MAYOR = [60, 62, 64, 65, 67, 69, 71]
export const LA_MENOR = [69, 71, 72, 74, 76, 77, 79]

/** ¿La lista es la escala pedida? (vale repetir la primera nota una octava arriba al final). Si no, dice qué revisar. */
export function revisarEscala(lista: unknown[] | undefined, meta: number[]): { ok: boolean; hint?: string } {
  if (!lista) return { ok: false, hint: 'No encuentro una lista llamada escala.' }
  const larga = [...meta, meta[0] + 12]
  for (let i = 0; i < lista.length; i++) {
    if (i >= larga.length) return { ok: false, hint: 'Hay notas de más: la escala tiene 7.' }
    if (lista[i] !== larga[i]) {
      if (i === 0) return { ok: false, hint: `La primera nota tiene que ser ${meta[0]}.` }
      return { ok: false, hint: `Revisa el salto número ${i}: del ${String(lista[i - 1])} al ${String(lista[i])}. Ahí va ${larga[i] - larga[i - 1] === 1 ? 'un semitono (1 tecla)' : 'un tono (2 teclas)'}.` }
    }
  }
  return lista.length >= 7 ? { ok: true } : { ok: false, hint: `Vas bien: llevas ${lista.length} de 7 notas.` }
}
