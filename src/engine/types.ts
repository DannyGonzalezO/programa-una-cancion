export interface NoteEvent {
  pitches: number[]
  start: number // en tiempos (negras)
  duration: number
  line: number // línea del código que lo generó (1-based)
  name: string | null // variable usada como nota, si la hay
  src?: { list: string; index: number }[] // de qué elemento de qué lista salió
}

/** Una lista creada por el código, con sus valores al terminar. */
export interface Lista { name: string; values: unknown[] }

/** Una función definida por el estudiante. */
export interface Funcion { name: string; params: { name: string; lista: boolean }[] }
/** Lo que entregan las funciones `escala` y `acorde` del estudiante en la tonalidad elegida. */
export interface Propio { escala: number[] | null; acordes: number[][] | null; errorEscala: string | null; errorAcorde: string | null }
export interface LlamadaResult { ok: boolean; nada: boolean; value: unknown; events: NoteEvent[]; error?: { type: string; message: string } }

export interface RunError {
  type: string
  message: string
  line: number | null
}

export interface RunResult {
  ok: boolean
  events: NoteEvent[]
  totalBeats: number
  output?: string // lo que el código imprimió con print
  listas?: Lista[]
  funciones?: Funcion[]
  propio?: Propio | null
  error?: RunError
}

/** Cómo se ejecuta una celda: las ayudas de teoría y las funciones que la clase incluye. */
export interface RunOpts {
  ayudas?: boolean // por defecto sí
  extras?: string[]
}

export interface ProbeResult {
  ok: boolean
  value?: unknown
  error?: { type: string; message: string }
}

export type MarkColor = 'rosa' | 'amarillo' | 'verde'

export interface VizMark {
  pitch: number
  color: MarkColor
}

export interface VizResult {
  ok: boolean
  marks: VizMark[]
  error?: RunError
}
