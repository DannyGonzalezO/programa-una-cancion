import { useSyncExternalStore } from 'react'

/** Cosas que el robot pide «probar» y que la plataforma detecta que el alumno hizo. */
export type Prueba = 'celda' | 'todo' | 'sonar' | 'piano' | 'bateria' | 'silenciar' | 'acordes' | 'maquina' | 'laboratorio' | 'pedales'

export const PRUEBA_TEXTO: Record<Prueba, string> = {
  celda: 'reproducir la celda',
  todo: 'reproducir todo',
  sonar: 'reproducir el ejemplo',
  piano: 'tocar el piano',
  bateria: 'probar la batería',
  silenciar: 'silenciar una celda',
  acordes: 'escuchar al menos 3 acordes',
  maquina: 'usar la máquina',
  laboratorio: 'mover las perillas',
  pedales: 'tocar con un pedal encendido',
}

export const PRUEBA_HECHO: Record<Prueba, string> = {
  celda: 'reproducido la celda',
  todo: 'reproducido todo',
  sonar: 'reproducido el ejemplo',
  piano: 'tocado el piano',
  bateria: 'probado la batería',
  silenciar: 'silenciado una celda',
  acordes: 'escuchado al menos 3 acordes',
  maquina: 'usado la máquina',
  laboratorio: 'movido las perillas',
  pedales: 'tocado con un pedal encendido',
}

/** Elementos de la interfaz que se destacan para cada prueba. */
export const PRUEBA_SELECTOR: Record<Prueba, string> = {
  celda: '[data-hl="play-celda"]',
  todo: '[data-hl="play-todo"]',
  sonar: '[data-hl="play-celda"], [data-hl="play-todo"]',
  piano: '.piano-wrap',
  bateria: '.pads',
  silenciar: '[data-hl="mute"]',
  acordes: '.mod-acordes',
  maquina: '[data-hl="maquina"]',
  laboratorio: '.lab-acordes',
  pedales: '.pedal',
}

let clave = ''
const hechas = new Map<string, Set<Prueba>>()
const subs = new Set<() => void>()
let version = 0
const avisar = () => { version++; subs.forEach((f) => f()) }

/** Paso en que se está (para que lo hecho en un paso no cuente en otro). */
export function pasoActual(lesson: number, paso: number) { clave = `${lesson}:${paso}` }
export function reiniciarPruebas() { hechas.clear(); avisar() }
export function marcar(...ps: Prueba[]) {
  if (!clave) return
  const s = hechas.get(clave) ?? new Set<Prueba>()
  hechas.set(clave, s)
  ps.forEach((p) => s.add(p))
  avisar()
}
/** Pruebas que faltan en un paso. */
export function faltan(lesson: number, paso: number, pedidas: Prueba[] | undefined): Prueba[] {
  const s = hechas.get(`${lesson}:${paso}`)
  return (pedidas ?? []).filter((p) => !s?.has(p))
}
/** Hace que el componente se redibuje cuando cambia lo hecho. */
export function usePruebas() {
  return useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => version)
}
