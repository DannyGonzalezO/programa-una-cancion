import type { Lista, NoteEvent } from '../engine/types'
import type { Cell, Project, Group, Sound, Kit } from '../project/types'
import type { Features } from './features'
import type { Prueba } from './pruebas'

export type Focus = 'codigo' | 'piano-roll' | 'instrumento' | 'reproducir' | 'celda-barra' | 'nombre' | 'herramienta'

/** Panel especial de un paso, entre las celdas y el instrumento. */
export type Herramienta = 'lista' | 'escala' | 'improvisar' | 'grados' | 'modulo' | 'tonalidades' | 'maquina' | 'laboratorio' | 'pedales' | 'propio'

/** Una celda tal como la ve la revisión de una actividad: su código y lo que sonó al ejecutarla. */
export interface TaskCell {
  group: Group
  title: string
  code: string
  beats: number // duración total en tiempos
  events: NoteEvent[]
  output: string // lo que imprimió el código
  listas: Lista[]
  startBar: number
  muted: boolean
  ok: boolean // se ejecutó sin errores
}

export interface TaskCtx {
  pedales: number // funciones que reciben una melodía y entregan otra distinta
  improvisadas: number // notas de la escala tocadas sobre los acordes de fondo
  tonalidades: number // tonalidades en que se escuchó el mismo código
  cells: TaskCell[]
  tests: { state: 'none' | 'pending' | 'ok' | 'fail'; message?: string } // resultado de las pruebas con entradas conocidas
}

/** Prueba de una función del estudiante: se ejecuta su código y se evalúa `expr`; debe dar `expect`. */
export interface FnTest {
  expr: string
  expect: unknown
  hint?: string
}

export interface CellSpec {
  group: Group
  title: string
  code: string
  sound?: Sound
  kit?: Kit
  oculta?: boolean
}

export interface LessonStep {
  title: string
  text: string // lo que dice el robot; los saltos de línea se respetan
  unlock?: Partial<Features> // lo que aparece al llegar a este paso
  robotGif?: string // GIF fijo del robot en este paso (sin valor, el robot va cambiando solo)
  imagen?: string // GIF de public/robot que acompaña al robot en este paso (por ejemplo, a Bingo)
  probar?: Prueba[] // cosas que el robot pide probar; si el estudiante no las hizo, se le avisa antes de avanzar
  herramienta?: Herramienta
  focus?: Focus // parte de la interfaz que se destaca mientras el robot explica
  code?: string | ((snap: (paso: number) => string | undefined) => string) // código que se pone en la primera celda al llegar por primera vez; con función, parte del código que el estudiante dejó en otro paso
  cellPatch?: Partial<Cell>[] // cambios a las celdas (por posición) al llegar por primera vez, por ejemplo `repeat`
  cells?: CellSpec[] // celdas que aparecen al llegar por primera vez a este paso (se suman, o reemplazan todas con `replace`)
  replace?: boolean
  tab?: Group // pestaña que se muestra al llegar a este paso
  extras?: string[] // funciones que la plataforma le presta al estudiante desde este paso (sin mostrar su código)
  // actividad: se muestra «¡Lo lograste!» cuando se cumple. `check` mira las celdas; `tests` prueba sus funciones.
  task?: {
    goal: string | ((code: string, ctx: TaskCtx) => string)
    check?: (code: string, ctx: TaskCtx) => boolean
    tests?: FnTest[]
    hint?: (ctx: TaskCtx) => string | undefined // ayuda mientras no se cumple
    cell?: number // celda cuyo código se prueba (por defecto, la primera)
  }
}

export interface Lesson {
  n: number
  name: string // Clase 1: Variables y Notas
  activity: string // nombre de la actividad (aparece arriba)
  base: Features
  ayudas?: boolean // las ayudas de teoría (escala_mayor…) están a mano; por defecto sí
  project: () => Project
  steps: LessonStep[]
}

// ---- revisiones simples de las actividades (miran el texto del código y lo que sonó) ----
export const count = (code: string, re: RegExp) => (code.match(re) ?? []).length
export const notes = (code: string) => count(code, /^\s*play(?:Note)?\(/gm)
export const firstArgs = (code: string) => [...code.matchAll(/play(?:Note)?\(\s*([^,)]+?)\s*,\s*([^)]+?)\s*\)/g)].map((m) => [m[1], m[2]])
export const numVars = (code: string) => count(code, /^\s*[A-Za-z_]\w*\s*=\s*\d+(\.\d+)?\s*(#.*)?$/gm)
export const valor = (code: string, nombre: string) => code.match(new RegExp(`^\\s*${nombre}\\s*=\\s*([\\d.]+)`, 'm'))?.[1]

export const sinComentarios = (code: string) => code.split('\n').map((l) => l.replace(/#.*$/, '')).join('\n')
export const tieneFor = (code: string) => /^\s*for\s+.+:/m.test(sinComentarios(code))
export const cuentaFor = (code: string) => count(sinComentarios(code), /^\s*for\s+.+:/gm)
export const tieneDef = (code: string) => /^\s*def\s+\w+\s*\(/m.test(sinComentarios(code))
export const cuentaDef = (code: string) => count(sinComentarios(code), /^\s*def\s+\w+\s*\(/gm)
export const lista = (c: TaskCell | undefined, nombre: string) => c?.listas.find((l) => l.name === nombre)?.values
export const tieneLista = (code: string) => /=\s*\[[^\]]+\]/.test(sinComentarios(code))
/** play sin sangría: lo que está «fuera» del for (el break). */
export const playsFueraDeFor = (code: string) => count(sinComentarios(code), /^play\(/gm)

export const casi = (a: number, b: number) => Math.abs(a - b) < 0.01
export const deGrupo = (ctx: TaskCtx, g: Group) => ctx.cells.filter((c) => c.group === g)
/** Acordes (3 notas o más) distintos que suenan en una celda. */
export const acordesDe = (c: TaskCell) => [...new Set(c.events.filter((e) => e.pitches.length >= 3).map((e) => e.pitches.join(',')))]
export const notasDistintas = (c: TaskCell) => new Set(c.events.flatMap((e) => e.pitches)).size
export const clasesDeTono = (pitches: number[]) => new Set(pitches.map((p) => p % 12))

export function featuresAt(lesson: Lesson, reached: number): Features {
  let f = lesson.base
  for (const s of lesson.steps.slice(0, reached + 1)) if (s.unlock) f = { ...f, ...s.unlock }
  return f
}

/** Funciones que la clase le presta al estudiante después de avanzar hasta el paso `reached`. */
export function extrasAt(lesson: Lesson, reached: number): string[] {
  return lesson.steps.slice(0, reached + 1).flatMap((s) => s.extras ?? [])
}
