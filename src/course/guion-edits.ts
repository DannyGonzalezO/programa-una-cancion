import type { Lesson, LessonStep } from './kit'

/** Un paso de la lista editada de una clase. `o` = posición del paso original (sin `o`, es un paso nuevo). */
export interface Entry { o?: number; title?: string; text?: string; goal?: string; code?: string; imagen?: string; robotGif?: string } // imagen/robotGif: '' = ninguna / automático
/** Cambios al guion hechos desde el editor: la lista completa de pasos de cada clase tocada + sugerencias generales. */
export interface GuionEdits { clases: Record<string, Entry[]>; sugerencias: string; sigs?: Record<string, string> }

const KEY = 'ptm.guion.v2'
export const EDITOR_CODE = 'rubbersoul'
export const VACIO: GuionEdits = { clases: {}, sugerencias: '' }

export function loadEdits(): GuionEdits {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...VACIO, ...(JSON.parse(raw) as Partial<GuionEdits>) } } catch { /* sin cambios guardados */ }
  return VACIO
}
export function saveEdits(e: GuionEdits) {
  try { localStorage.setItem(KEY, JSON.stringify(e)) } catch { /* almacenamiento bloqueado */ }
}

/** Huella del guion original de una clase: si el guion cambia (por ejemplo, al incorporar los cambios), los cambios viejos dejan de valer porque apuntan a pasos que ya no son los mismos. */
export function sig(l: Lesson): string {
  let h = 5381
  for (const c of l.steps.map((s) => s.title + '\u0001' + s.text).join('\u0002')) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0
  return `${l.steps.length}:${h.toString(36)}`
}

/** Descarta los cambios de las clases cuyo guion original ya no es el mismo con el que se editó. */
export function prune(lessons: Record<number, Lesson>, e: GuionEdits): { edits: GuionEdits; dropped: number[] } {
  const clases: Record<string, Entry[]> = {}, sigs: Record<string, string> = {}, dropped: number[] = []
  for (const [n, list] of Object.entries(e.clases)) {
    const l = lessons[Number(n)]
    if (l && e.sigs?.[n] === sig(l)) { clases[n] = list; sigs[n] = e.sigs[n] } else dropped.push(Number(n))
  }
  return { edits: { ...e, clases, sigs }, dropped }
}

export const identity = (l: Lesson): Entry[] => l.steps.map((_, o) => ({ o }))
const patched = (e: Entry) => e.title !== undefined || e.text !== undefined || e.goal !== undefined || e.code !== undefined || e.imagen !== undefined || e.robotGif !== undefined
/** ¿La lista es distinta de la original (orden, pasos nuevos o borrados, textos)? */
export function isChanged(l: Lesson, list: Entry[]) {
  return list.length !== l.steps.length || list.some((e, i) => e.o !== i || patched(e))
}

/** La clase con los cambios aplicados (el original no se toca). */
export function withEdits(lesson: Lesson, edits: GuionEdits = loadEdits()): Lesson {
  const list = edits.clases[String(lesson.n)]
  if (!list || edits.sigs?.[String(lesson.n)] !== sig(lesson)) return lesson
  const steps: LessonStep[] = list.map((e) => {
    const s = e.o !== undefined ? lesson.steps[e.o] : undefined
    const gifs = { ...(e.imagen ? { imagen: e.imagen } : {}), ...(e.robotGif ? { robotGif: e.robotGif } : {}) }
    if (!s) return { title: e.title ?? 'Paso nuevo', text: e.text ?? '', ...(e.code !== undefined ? { code: e.code } : {}), ...gifs }
    const task = s.task && e.goal !== undefined && typeof s.task.goal === 'string' ? { ...s.task, goal: e.goal } : s.task
    return { ...s, title: e.title ?? s.title, text: e.text ?? s.text, task, ...(e.code !== undefined ? { code: e.code } : {}), ...(e.imagen !== undefined ? { imagen: e.imagen || undefined } : {}), ...(e.robotGif !== undefined ? { robotGif: e.robotGif || undefined } : {}) }
  })
  return { ...lesson, steps }
}

/** Archivo para mandar: descripción legible de lo editado, con los textos originales para ubicarlo, más las sugerencias. */
export function exportEdits(lessons: Record<number, Lesson>, edits: GuionEdits) {
  const clases: unknown[] = []
  for (const [n, list] of Object.entries(edits.clases)) {
    const l = lessons[Number(n)]
    if (!l || !isChanged(l, list)) continue
    const usados = new Set(list.map((e) => e.o))
    clases.push({
      clase: Number(n),
      orden_final: list.map((e, i) => `${i + 1}. ${e.title ?? (e.o !== undefined ? l.steps[e.o].title : 'Paso nuevo')}${e.o === undefined ? ' (NUEVO)' : ` (era el paso ${e.o + 1})`}`),
      eliminados: l.steps.map((s, o) => ({ paso_original: o + 1, titulo: s.title })).filter((x) => !usados.has(x.paso_original - 1)),
      pasos_editados: list.flatMap((e, i) => {
        if (!patched(e)) return []
        const s = e.o !== undefined ? l.steps[e.o] : undefined
        return [{ posicion_final: i + 1, nuevo: e.o === undefined, original: s ? { titulo: s.title, texto: s.text, meta: typeof s.task?.goal === 'string' ? s.task.goal : undefined, codigo: typeof s.code === 'string' ? s.code : undefined, imagen: s.imagen, robot_gif: s.robotGif } : undefined, cambios: { titulo: e.title, texto: e.text, meta: e.goal, codigo: e.code, imagen: e.imagen === '' ? '(ninguna)' : e.imagen, robot_gif: e.robotGif === '' ? '(automático)' : e.robotGif } }]
      }),
    })
  }
  return JSON.stringify({ tipo: 'cambios-del-guion', sugerencias_generales: edits.sugerencias.trim() || undefined, clases, crudo: edits }, null, 2)
}

export const countChanges = (lessons: Record<number, Lesson>, edits: GuionEdits) =>
  Object.entries(edits.clases).filter(([n, list]) => lessons[Number(n)] && isChanged(lessons[Number(n)], list)).length + (edits.sugerencias.trim() ? 1 : 0)
