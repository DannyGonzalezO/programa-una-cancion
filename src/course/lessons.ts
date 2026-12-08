import { newCell } from '../project/store'
import type { Project } from '../project/types'
import { MINIMO, type Features } from './features'

export interface LessonStep {
  title: string
  text: string // el robot lo dice; los saltos de línea se respetan
  unlock?: Partial<Features> // lo que se desbloquea al llegar a este paso
  focus?: Focus // parte de la interfaz que se destaca mientras el robot explica
}

export type Focus = 'codigo' | 'piano-roll' | 'instrumento' | 'reproducir' | 'nombre'

export interface Lesson {
  n: number
  name: string // Clase 1: Variables y Notas
  activity: string // nombre de la actividad (aparece en la celda)
  base: Features
  project: () => Project
  steps: LessonStep[]
}

// TEXTO DE PRUEBA: sirve para ver cómo funciona la dinámica (robot, flechas y desbloqueos).
export const LESSONS: Record<number, Lesson> = {
  1: {
    n: 1,
    name: 'Clase 1: Variables y Notas',
    activity: 'Actividad 1: Mi primera melodía',
    base: MINIMO,
    project: () => ({
      bpm: 100,
      cells: [newCell('melodia', 1, {
        title: 'Actividad 1: Mi primera melodía',
        code: '# Actividad 1: Mi primera melodía\nla = 69\ndo = 72\n\nplayNote(la, 1)\nplayNote(do, 1)\n',
      })],
    }),
    steps: [
      { title: '¡Hola!', text: 'Texto de prueba. ¡Hola! Soy tu robot guía. Hoy vas a hacer tu primera música con código.' },
      { title: 'Las variables', text: 'Texto de prueba. Una variable es una cajita con nombre. Por ejemplo, la = 69 guarda el número 69 en una caja llamada «la». Aquí es donde escribes tu código.', focus: 'codigo' },
      { title: 'Las notas', text: 'Texto de prueba. Cada nota tiene un número. El 69 es La y el 72 es Do. El instrumento de abajo te muestra el número de cada tecla.', focus: 'instrumento' },
      { title: 'playNote', text: 'Texto de prueba. playNote(la, 1) toca la nota que está en la caja «la» durante 1 tiempo.\nCada nota de tu código aparece como un bloque en el piano roll.', focus: 'piano-roll' },
      { title: 'Prueba tú', text: 'Texto de prueba. Aprieta Reproducir y escucha tu melodía. Después cambia un número y vuelve a probar.', focus: 'reproducir' },
      { title: '¡Nuevo botón!', text: 'Texto de prueba. Cuando una melodía te guste, puedes repetirla sin parar.', unlock: { loop: true } },
      { title: 'Más control', text: 'Texto de prueba. Ahora puedes cambiar la velocidad de la música y reproducir solo tu celda.', unlock: { tempo: true, cellPlay: true } },
      { title: '¡Listo!', text: 'Texto de prueba. Terminaste la Clase 1. Cuando quieras, vuelve al menú y entra al Modo Libre para jugar sin límites.' },
    ],
  },
}

/** Funciones disponibles después de avanzar hasta el paso `reached` (inclusive). */
export function featuresAt(lesson: Lesson, reached: number): Features {
  let f = lesson.base
  for (const s of lesson.steps.slice(0, reached + 1)) if (s.unlock) f = { ...f, ...s.unlock }
  return f
}
