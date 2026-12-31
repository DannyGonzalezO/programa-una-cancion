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
