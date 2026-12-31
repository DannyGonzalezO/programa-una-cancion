import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { casi, deGrupo, type Lesson } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// Números de batería de la plataforma: bombo 0, caja 2, hi-hat 4, tom grave 11, tom medio 7, tom agudo 8.

const HIHAT = '# Esta celda toca solo el hi-hat durante 4 compases\nhihat = 4\n\nfor i in range(4):\n' + '    play(hihat, 0.5)\n'.repeat(8)
const BOMBO = '# Esta celda toca solo el bombo durante 4 compases\n# Fíjate cómo suena junto a la celda del hi-hat\nbombo = 0\n\nfor i in range(4):\n    play(bombo, 1)\n    rest(1)\n    play(bombo, 1)\n    rest(1)\n'
const CAJA = '# Sonidos disponibles:\n# caja = 2\n# tom grave = 11\n# tom medio = 7\n# tom agudo = 8\ncaja = 2\n\nfor i in range(4):\n    # Escribe aquí tu patrón de caja y toms\n    # Usa rest(...) para los silencios\n    rest(4)\n'
const BATERIA = '# Acompañamiento de batería (4 compases)\nbombo = 0\ncaja = 2\nhihat = 4\n\nfor i in range(4):\n    play(bombo, 0.5)\n    play(hihat, 0.5)\n    play(caja, 0.5)\n    play(hihat, 0.5)\n    play(bombo, 0.5)\n    play(hihat, 0.5)\n    play(caja, 0.5)\n    play(hihat, 0.5)\n'
const MELODIA = '# Melodía de ejemplo (16 tiempos)\nre = 62\nfa = 65\nsol = 67\nla = 69\ndo = 72\n\nfor i in range(2):\n    play(re, 0.5)\n    play(fa, 0.5)\n    play(sol, 1)\n    play(la, 1)\n    play(sol, 0.5)\n    play(fa, 0.5)\n    play(re, 1)\n    play(do, 1)\n    play(la, 2)\n'
const ritmoVacio = '# Mi ritmo: 4 compases (16 tiempos)\n# Sonidos: bombo = 0, caja = 2, hi-hat = 4, toms = 11, 7 y 8\nbombo = 0\ncaja = 2\nhihat = 4\n\n# Escribe tu ritmo aquí\n'
const melodiaVacia = '# Mi melodía: 4 compases (16 tiempos)\n# Define tus notas con variables:\n\n\n# Escribe tu melodía aquí\n'

const base = { ...MINIMO, editor: true, roll: true, instrument: true, cellPlay: true, loop: true, sound: true, lineCount: true, tabs: ['ritmo'] as Group[] }

export const CLASE3: Lesson = {
  n: 3,
  name: 'Clase 3: Paralelismo e instrumentalización',
  activity: 'Clase 3: Paralelismo',
  base,
  project: () => ({
    bpm: 120,
    cells: [newCell('ritmo', 1, { title: 'Hi-hat', code: HIHAT }), newCell('ritmo', 2, { title: 'Bombo', code: BOMBO })],
  }),
  steps: [
    {
      title: 'Pensando en Bingo',
      robotGif: 'mirando.gif',
      text: 'Estaba pensando en mi amigo **Bingo**. Es muy talentoso, toca cada tambor de la batería con una precisión increíble, es como si [[cada pata que usa para tocar sus tambores tuviera un cerebro propio... Hace muchas cosas distintas al mismo tiempo...]]',
      imagen: 'bingo.gif',
    },
    {
      title: 'Paralelismo',
      probar: ['celda', 'todo'],
      robotGif: 'cabeza.gif',
      text: '[[BzzzzzTTT --- aGH! mI CABeZA! -----]] `nueva... información computacional.....`\nA la ejecución de procesos paralelos e independientes, es decir, que se van ejecutando al mismo tiempo sin depender entre ellos, en la computación se le llama **"paralelismo"**.\nEn el caso de este mundo virtual, [[tenemos celdas]]. Hasta ahora habíamos trabajado solamente con una a la vez, lo que nos permitió hacer melodías y ritmos, pero en realidad, [[se pueden escribir varias por separado, y sonar sincronizadas al mismo tiempo.]]\nEn este ejemplo rítmico, una celda toca solo el hi-hat y la otra solo el bombo. Cada celda puedes pensarla como una pata de Bingo.\n[[Reproduce cada una por separado con "Reproducir celda" y luego las dos juntas con "Reproducir todo", arriba.]]',
      focus: 'reproducir',
    },
    {
      title: 'Silenciar una capa',
      robotGif: 'mirando.gif',
      text: 'A veces, querrás solamente escuchar algunas capas. Con el botón **"Silenciar"** de cada celda, esa capa deja de sonar cuando usas "Reproducir todo".\n¡Pruébalo! [[Silencia una celda y reproduce todo, luego actívala de nuevo.]]',
      unlock: { mute: true },
      focus: 'celda-barra',
      task: { goal: 'Silencia una celda y escucha cómo cambia', check: (_c, x) => x.cells.some((c) => c.muted) },
    },
    {
      title: 'Actividad 1: caja y toms',
      robotGif: 'caminando.gif',
      text: 'Así como pueden ser dos, también pueden ser tres. [[Agregué una tercera celda para otra capa: la caja y los toms.]] El tom grave es el 11, el medio es el 7 y el agudo es el 8.\n[[Escribe un patrón de 4 compases (16 tiempos) con la caja y al menos un tom que acompañen al bombo y al hi-hat.]] Recuerda usar `rest` para los silencios.',
      cells: [{ group: 'ritmo', title: 'Caja y toms', code: CAJA }],
      focus: 'codigo',
      task: {
        goal: 'Una celda nueva de 16 tiempos con caja (2) y un tom (7, 8 u 11)',
        check: (_c, x) => { const r = deGrupo(x, 'ritmo')[2]; if (!r || !r.ok) return false; const p = r.events.flatMap((e) => e.pitches); return casi(r.beats, 16) && p.includes(2) && p.some((n) => [7, 8, 11].includes(n)) },
      },
    },
    {
      title: 'Ritmo y melodía',
      probar: ['todo'],
      robotGif: 'boombox.gif',
      text: 'Si antes usamos celdas para hacer melodías, y también para hacer ritmos, entonces ahora [[podríamos tener ritmos y melodías al mismo tiempo con paralelismo]]. Cada una está en [[pestañas separadas]], **"Melodía"** con una celda de piano, y **"Ritmo"** con una celda de batería.\n[[Reproduce todo y escucha cómo se acompañan.]]',
      unlock: { tabs: ['ritmo', 'melodia'] },
      cells: [{ group: 'ritmo', title: 'Batería', code: BATERIA }, { group: 'melodia', title: 'Melodía', code: MELODIA }],
      replace: true,
      tab: 'melodia',
      focus: 'reproducir',
    },
    {
      title: 'Actividad final: Code Together',
      robotGif: 'caminando.gif',
      text: 'Recordarás que hace poco ayudamos a Bingo, creando una sección rítmica que acompañe la melodía de su banda. Inspirado por esa obra de colaboración, se me ocurrió una idea.\n[[Vas a hacer una pequeña pieza musical, de 4 compases (16 tiempos) con sección rítmica y sección melódica de manera paralela.]] Cuando sea el momento, con ayuda de mis amigos presentes en la sala, [[recibirás la parte rítmica o la parte melódica de alguien más, y tendrás que colaborar para completar la parte restante]] ¡Como si fueran integrantes de una banda haciendo sus secciones por separado!',
      cells: [
        { group: 'ritmo', title: 'Mi ritmo', code: ritmoVacio },
        { group: 'melodia', title: 'Mi melodía', code: melodiaVacia },
      ],
      replace: true,
      tab: 'melodia',
      focus: 'codigo',
      task: {
        goal: 'Una melodía de 4 compases y un ritmo de 4 compases.',
        check: (_c, x) => { const m = deGrupo(x, 'melodia')[0], r = deGrupo(x, 'ritmo')[0]; return !!m && !!r && m.ok && r.ok && casi(m.beats, 16) && casi(r.beats, 16) && m.events.length >= 4 && r.events.length >= 4 },
      },
    },
    {
      title: 'All Together Now',
      robotGif: 'boombox.gif',
      text: 'Eso es, todos juntos podemos colaborar y ayudarnos, inspirar y sorprendernos, es la magia de crear con más personas. Por eso, si tienes dudas, o simplemente quieres preguntar o compartir algo, [[¡mira a tu lado y podrías encontrar a alguien!]]',
      imagen: 'bingo.gif',
    },
  ],
}
