import { newCell } from '../project/store'
import type { Project } from '../project/types'
import { MINIMO, type Features } from './features'

export type Focus = 'codigo' | 'piano-roll' | 'instrumento' | 'reproducir' | 'celda-barra' | 'nombre'

export interface LessonStep {
  title: string
  text: string // lo que dice el robot; los saltos de línea se respetan
  unlock?: Partial<Features> // lo que aparece al llegar a este paso
  focus?: Focus // parte de la interfaz que se destaca mientras el robot explica
  code?: string // código que se pone en la celda al llegar por primera vez a este paso
  task?: { goal: string; check: (code: string) => boolean } // actividad: se muestra «¡Lo lograste!» cuando se cumple
}

export interface Lesson {
  n: number
  name: string // Clase 1: Variables y Notas
  activity: string // nombre de la actividad (aparece arriba)
  base: Features
  project: () => Project
  steps: LessonStep[]
}

// ---- revisiones simples de las actividades (miran el texto del código) ----
const count = (code: string, re: RegExp) => (code.match(re) ?? []).length
const notes = (code: string) => count(code, /^\s*playNote\(/gm)
const firstArgs = (code: string) => [...code.matchAll(/playNote\(\s*([^,)]+?)\s*,\s*([^)]+?)\s*\)/g)].map((m) => [m[1], m[2]])
const numVars = (code: string) => count(code, /^\s*[A-Za-z_]\w*\s*=\s*\d+(\.\d+)?\s*(#.*)?$/gm)

const valor = (code: string, nombre: string) => code.match(new RegExp(`^\\s*${nombre}\\s*=\\s*([\\d.]+)`, 'm'))?.[1]

const EJ_SECUENCIA = '# Una melodía simple\nplayNote(60, 1)\nplayNote(62, 1)\nplayNote(64, 1)\nplayNote(60, 1)\n'
const EJ_VARIABLES = '# Ahora con variables\ndo = 60\nre = 62\nmi = 64\n\nplayNote(do, 1)\nplayNote(re, 1)\nplayNote(mi, 1)\nplayNote(do, 1)\n'
const EJ_DURACION = '# Cambia las duraciones usando variables\ndo = 60\nmi = 64\nsol = 67\n\nplayNote(do, 1)\nplayNote(mi, 1)\nplayNote(sol, 2)\n'
const EJ_ESTRELLITA =
  '# Estrellita, ¿dónde estás?\ndo = 60\nre = 62\nmi = 64\nfa = 65\nsol = 67\nla = 69\ncorta = 1\nlarga = 2\n\n' +
  'playNote(do, corta)\nplayNote(do, corta)\nplayNote(sol, corta)\nplayNote(sol, corta)\nplayNote(la, corta)\nplayNote(la, corta)\nplayNote(sol, larga)\n' +
  'playNote(fa, corta)\nplayNote(fa, corta)\nplayNote(mi, corta)\nplayNote(mi, corta)\nplayNote(re, corta)\nplayNote(re, corta)\nplayNote(do, larga)\n'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
export const LESSONS: Record<number, Lesson> = {
  1: {
    n: 1,
    name: 'Clase 1: Variables y Notas',
    activity: 'Clase 1: Mis primeras notas',
    base: MINIMO,
    project: () => ({
      bpm: 100,
      cells: [newCell('melodia', 1, { title: 'Mis primeras notas', code: 'playNote(60, 1)\n' })],
    }),
    steps: [
      {
        title: '¡Bienvenida!',
        text: '¡Hola! Soy Bot Lennon, tu robot guía. ¡Te doy la bienvenida al curso «Programa una canción»!\nAquí vas a hacer música escribiendo código.',
      },
      {
        title: 'Clase 1',
        text: 'En esta clase vas a aprender tres cosas: cómo tocar una nota, cómo cambiar cuánto dura, y cómo ponerle nombre a las cosas con variables.\n¡Vamos de a poco!',
      },
      {
        title: 'La celda de código',
        text: 'Esta es la celda de código. Aquí escribes instrucciones para el computador, en un lenguaje que se llama Python.\nPor ahora tiene una sola línea.',
        unlock: { editor: true },
        focus: 'codigo',
      },
      {
        title: 'El piano roll',
        text: 'Este es el piano roll. Dibuja tu música: cada bloque es una nota. Mientras más arriba, más aguda; mientras más a la derecha, más tarde suena.',
        unlock: { roll: true },
        focus: 'piano-roll',
      },
      {
        title: 'El instrumento virtual',
        text: 'Este es el instrumento virtual. Tócalo con el mouse o con el teclado del computador. ¡Prueba! Cada tecla tiene un número, y con las flechas ↑ ↓ cambias de octava.',
        unlock: { instrument: true },
        focus: 'instrumento',
      },
      {
        title: 'Reproducir la celda',
        text: 'Y este botón hace sonar tu código. Aprieta «Reproducir celda» y escucha qué dice tu línea de código.',
        unlock: { cellPlay: true },
        focus: 'celda-barra',
      },
      {
        title: 'Actividad 1: los tonos',
        text: 'La línea playNote(60, 1) toca una nota. El primer número, el 60, es el tono: qué tan grave o aguda es.\n¡Cámbialo por otro número entre 48 y 84 y vuelve a reproducir!',
        focus: 'codigo',
        code: 'playNote(60, 1)\n',
        task: { goal: 'Cambia el 60 por otro tono', check: (c) => firstArgs(c).some(([n]) => /^\d+$/.test(n) && n !== '60') },
      },
      {
        title: 'Actividad 2: la duración',
        text: 'El segundo número, el 1, es la duración: cuántos tiempos suena la nota.\nCámbialo por 2, por 0.5, o por lo que quieras. ¿Qué pasa con el bloque del piano roll?',
        focus: 'codigo',
        code: 'playNote(60, 1)\n',
        task: { goal: 'Cambia la duración (el segundo número)', check: (c) => firstArgs(c).some(([, d]) => /^\d+(\.\d+)?$/.test(d) && d !== '1') },
      },
      {
        title: 'Una melodía',
        text: 'Si escribes varias líneas playNote, suenan una después de otra, de arriba hacia abajo. Así se arma una melodía.\nEste ejemplo toca: do, re, mi, do.',
        focus: 'codigo',
        code: EJ_SECUENCIA,
      },
      {
        title: 'Actividad 3: tu secuencia',
        text: 'Ahora tú: cambia los tonos, las duraciones, o el orden de las líneas. Hasta puedes agregar más notas. Reproduce y escucha cómo cambia la melodía.',
        focus: 'codigo',
        task: { goal: 'Modifica la melodía (al menos 3 notas)', check: (c) => notes(c) >= 3 && c.trim() !== EJ_SECUENCIA.trim() },
      },
      {
        title: 'Las variables',
        text: 'Escribir números sueltos es difícil de recordar. Por eso existen las variables: una variable es un nombre que le damos a un valor.\nEn música, a esos nombres les llamamos notas: do, re, mi…',
        focus: 'codigo',
        code: 'mi = 64\nplayNote(mi, 1)\n',
      },
      {
        title: 'Variables en secuencia',
        text: 'Ahora el ejemplo usa do = 60. Se lee «do vale 60». Desde ahí, escribir do es lo mismo que escribir 60. ¡Y es mucho más fácil de leer!',
        focus: 'codigo',
        code: EJ_VARIABLES,
      },
      {
        title: 'Actividad 4: tus variables',
        text: 'Crea al menos 3 variables con nombre de nota (por ejemplo sol = 67 y la = 69) y úsalas en una secuencia de playNote.\nPuedes usar el instrumento virtual para encontrar los números.',
        focus: 'codigo',
        code: '# Crea tus variables aquí\n\n\n# Y úsalas aquí\n',
        task: { goal: 'Crea 3 variables y úsalas en playNote', check: (c) => numVars(c) >= 3 && firstArgs(c).filter(([n]) => /^[A-Za-z_]\w*$/.test(n)).length >= 3 },
      },
      {
        title: 'Actividad 5: duraciones con nombre',
        text: 'También puedes ponerle nombre a las duraciones. Crea variables como corta = 0.5 y larga = 2, y úsalas como segundo valor de playNote. Cambiando una sola variable, cambia toda tu música.',
        focus: 'codigo',
        code: EJ_DURACION,
        task: { goal: 'Usa una variable como duración', check: (c) => numVars(c) >= 1 && firstArgs(c).some(([, d]) => /^[A-Za-z_]\w*$/.test(d)) },
      },
      {
        title: 'Una melodía famosa',
        text: 'Mira cómo se ve todo junto: «Estrellita, ¿dónde estás?» con variables para las notas y para las duraciones. ¡Reprodúcela! Y cambia «corta» o «larga» para ver cómo cambia toda la canción.',
        focus: 'codigo',
        code: EJ_ESTRELLITA,
        task: { goal: 'Cambia el valor de «corta» o «larga» y reproduce', check: (c) => { const k = valor(c, 'corta'), l = valor(c, 'larga'); return k !== undefined && l !== undefined && (k !== '1' || l !== '2') } },
      },
      {
        title: 'Actividad final: ¡tu melodía!',
        text: 'Ahora crea la tuya. Puedes buscar en internet una canción que te guste con sus notas, inventar una nueva, o improvisar con el instrumento virtual.\n¡Y como premio, desbloqueaste el bucle y los otros sonidos del piano!',
        unlock: { loop: true, sound: true },
        focus: 'codigo',
        code: '# ¡Tu melodía!\n',
        task: { goal: 'Escribe tu melodía (al menos 4 notas)', check: (c) => notes(c) >= 4 },
      },
      {
        title: '¡Terminaste!',
        text: '¡Lo lograste! Hoy aprendiste a tocar notas, a cambiar su duración y a usar variables.\nVuelve al menú cuando quieras, o sigue jugando con tu melodía.',
      },
    ],
  },
}

/** Funciones disponibles después de avanzar hasta el paso `reached` (inclusive). */
export function featuresAt(lesson: Lesson, reached: number): Features {
  let f = lesson.base
  for (const s of lesson.steps.slice(0, reached + 1)) if (s.unlock) f = { ...f, ...s.unlock }
  return f
}
