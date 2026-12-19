import { newCell } from '../../project/store'
import { FULL } from '../features'
import { acordesDe, cuentaDef, cuentaFor, deGrupo, numVars, tieneLista, type Lesson, type TaskCtx } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// Clase final: sin guía paso a paso. Todo está desbloqueado y las ayudas de teoría están a mano.

const RITMO = '# Sección rítmica: tu batería\n# Sonidos: bombo 0, caja 2, hi-hat 4, toms 7, 8 y 11, crash 9, ride 10\nbombo = 0\ncaja = 2\nhihat = 4\n\n'
const ARMONIA = '# Sección de acordes: tu progresión\n# Ayudas: acorde_mayor(nota), acorde_menor(nota), escala_mayor(nota), escala_menor(nota)\n\n'
const MELODIA = '# Sección melódica: tu melodía\n# Usa variables para las notas y un for para repetir\n\n'

const todo = (x: TaskCtx) => x.cells.map((c) => c.code).join('\n')
const marca = (ok: boolean, t: string) => `${ok ? '✔' : '✘'} ${t}`

export const CLASE6: Lesson = {
  n: 6,
  name: 'Clase 6: Canción final',
  activity: 'Clase 6: Canción final',
  base: FULL,
  project: () => ({
    bpm: 110,
    cells: [
      newCell('ritmo', 1, { title: 'Mi batería', code: RITMO }),
      newCell('armonia', 1, { title: 'Mis acordes', code: ARMONIA }),
      newCell('melodia', 1, { title: 'Mi melodía', code: MELODIA }),
    ],
  }),
  steps: [
    {
      title: '¡La última clase!',
      text: '¡Llegamos al final! Hoy no hay pasos que seguir: tú y tu grupo van a componer una canción con todo lo que aprendieron.\nTienen unos 60 minutos. Yo te dejo algunas metas y una lista para revisar al final.',
    },
    {
      title: 'Primero, planifiquen',
      text: 'Antes de escribir código, tomen un cuaderno y conversen: ¿qué ánimo tendrá su canción? ¿alegre, triste, de suspenso? ¿Qué escala usarán? ¿Cuántas secciones tendrá: intro, verso, coro?\nPlanificar ahorra tiempo.',
    },
    {
      title: 'Lo que necesita su canción',
      text: 'Su canción tiene tres partes: una sección rítmica en una celda de Ritmo, una sección de acordes en una celda de Armonía y una sección melódica en una celda de Melodía.\nYa les dejé una celda de cada una. Pueden copiar y pegar código de las clases anteriores. ¡Y usar el menor código posible!',
    },
    {
      title: 'Meta 1: la batería',
      text: 'Empiecen por el ritmo. Escribe un patrón en la celda «Mi batería» que dure al menos 16 tiempos y use un for.',
      tab: 'ritmo',
      task: { goal: 'Batería de al menos 16 tiempos con un for', check: (_c, x) => { const r = deGrupo(x, 'ritmo')[0]; return !!r && r.ok && r.beats >= 16 && cuentaFor(r.code) >= 1 } },
    },
    {
      title: 'Meta 2: los acordes',
      text: 'Ahora los acordes. En la celda «Mis acordes» arma una progresión con al menos 3 acordes distintos, que dure 16 tiempos o más. Pueden usar acorde_mayor, acorde_menor o sus propias listas.',
      tab: 'armonia',
      task: { goal: 'Progresión de 3 acordes distintos, de 16 tiempos o más', check: (_c, x) => { const a = deGrupo(x, 'armonia')[0]; return !!a && a.ok && a.beats >= 16 && acordesDe(a).length >= 3 } },
    },
    {
      title: 'Meta 3: la melodía',
      text: 'Y la melodía, que va por encima de todo lo demás. Escribe en «Mi melodía» al menos 8 notas, usando variables, y que dure 16 tiempos o más.',
      tab: 'melodia',
      task: { goal: 'Melodía de 8 notas o más, con variables, de 16 tiempos o más', check: (_c, x) => { const m = deGrupo(x, 'melodia')[0]; return !!m && m.ok && m.beats >= 16 && m.events.length >= 8 && numVars(m.code) >= 3 } },
    },
    {
      title: 'Meta 4: la estructura',
      text: 'Una canción tiene secciones: intro, verso, coro, puente, final. Con la vista Arreglo deciden cuándo suena cada celda.\nAgreguen más celdas (por ejemplo un coro), y hagan que alguna empiece en un compás distinto del 1.',
      task: { goal: 'Al menos 4 celdas y alguna que no empiece en el compás 1', check: (_c, x) => x.cells.length >= 4 && x.cells.some((c) => c.startBar > 1) },
    },
    {
      title: 'La lista de verificación',
      text: 'Para terminar, revisen qué conceptos del curso usaron en su canción. No es obligatorio usarlos todos, ¡pero con ellos el código queda más corto y elegante!',
      task: {
        goal: (_c, x) => {
          const t = todo(x)
          return 'Revisa tu canción: ' + [
            marca(numVars(t) >= 3, 'variables'), marca(cuentaFor(t) >= 1, 'un for'), marca(tieneLista(t), 'una lista'),
            marca(cuentaDef(t) >= 1, 'una función propia'), marca(x.cells.filter((c) => c.ok && c.beats > 0).length >= 3, 'celdas en paralelo'),
          ].join('  ')
        },
        check: (_c, x) => { const t = todo(x); return numVars(t) >= 3 && cuentaFor(t) >= 1 && tieneLista(t) && cuentaDef(t) >= 1 && x.cells.filter((c) => c.ok && c.beats > 0).length >= 3 },
      },
    },
    {
      title: '¡Terminaste el curso!',
      text: '¡Lo lograste! Compusiste una canción con código: variables, ciclos, listas, funciones y varias capas sonando a la vez.\nAhora toca el concierto de cierre: cada grupo presenta su canción, y el resto deja «dos estrellas y un deseo». ¡Felicitaciones!',
    },
  ],
}
