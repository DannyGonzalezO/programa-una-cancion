import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { casi, deGrupo, notasDistintas, numVars, type Lesson } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// Números de batería de la plataforma: bombo 0, caja 2, hi-hat 4, tom grave 11, tom medio 7, tom agudo 8.

const HIHAT = '# Esta celda toca solo el hi-hat durante 4 compases\nhihat = 4\n\nfor i in range(4):\n' + '    play(hihat, 0.5)\n'.repeat(8)
const BOMBO = '# Esta celda toca solo el bombo durante 4 compases\n# Fíjate cómo suena junto a la celda del hi-hat\nbombo = 0\n\nfor i in range(4):\n    play(bombo, 1)\n    rest(1)\n    play(bombo, 1)\n    rest(1)\n'
const CAJA = '# Sonidos disponibles:\n# caja = 2\n# tom grave = 11\n# tom medio = 7\n# tom agudo = 8\ncaja = 2\n\nfor i in range(4):\n    # Escribe aquí tu patrón de caja y toms\n    # Usa rest(...) para los silencios\n    rest(4)\n'
const BATERIA = '# Acompañamiento de batería (4 compases)\nbombo = 0\ncaja = 2\nhihat = 4\n\nfor i in range(4):\n    play(bombo, 0.5)\n    play(hihat, 0.5)\n    play(caja, 0.5)\n    play(hihat, 0.5)\n    play(bombo, 0.5)\n    play(hihat, 0.5)\n    play(caja, 0.5)\n    play(hihat, 0.5)\n'
const MELODIA = '# Melodía de ejemplo (16 tiempos)\nre = 62\nfa = 65\nsol = 67\nla = 69\ndo = 72\n\nfor i in range(2):\n    play(re, 0.5)\n    play(fa, 0.5)\n    play(sol, 1)\n    play(la, 1)\n    play(sol, 0.5)\n    play(fa, 0.5)\n    play(re, 1)\n    play(do, 1)\n    play(la, 2)\n'
const seccion = (n: number, golpes: string) =>
  `# Sección ${n} - Batería\nbombo = 0\ncaja = 2\nhihat = 4\n\n# Patrón ${n}: 3 compases\nfor i in range(3):\n${golpes}\n# Break ${n}: 1 compás\nplay(caja, 0.5)\nplay(caja, 0.5)\nplay(caja, 1)\nplay(bombo, 2)\n`
const G = (l: string[]) => l.map((x) => `    play(${x})\n`).join('')
const PAT = [
  G(['bombo, 0.5', 'hihat, 0.5', 'caja, 0.5', 'hihat, 0.5', 'bombo, 0.5', 'hihat, 0.5', 'caja, 0.5', 'hihat, 0.5']),
  G(['bombo, 1', 'caja, 1', 'bombo, 1', 'caja, 0.5', 'caja, 0.5']),
  G(['bombo, 0.5', 'bombo, 0.5', 'caja, 1', 'hihat, 0.5', 'bombo, 0.5', 'caja, 1']),
]
const melodiaVacia = (n: number) => `# Sección ${n} - Melodía (suena en paralelo con la batería)\n# Define tus notas con variables:\n\n\n# Escribe tu melodía aquí.\n# Debe durar lo mismo que la batería: 16 tiempos\n`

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
      title: 'Paralelismo',
      text: '¡Hola otra vez! Bingo quedó tan contento con su beat que quiere formar una banda. Pero una banda toca todo a la vez: el baterista, el bajista y la cantante, cada uno con lo suyo.\nEso se llama paralelismo, y hoy vamos a hacer que varias cosas suenen al mismo tiempo.',
      imagen: 'bingo.gif',
    },
    {
      title: 'Dos capas',
      text: 'Bingo toca el hi-hat con una pata y el bombo con un pie... pero el computador no tiene patas. Así que ahora tienes dos celdas: una toca solo el hi-hat y la otra solo el bombo. Cada celda es una capa de la música.\nReproduce cada una por separado con «Reproducir celda» y luego las dos juntas con «Reproducir todo», arriba.',
      focus: 'reproducir',
    },
    {
      title: 'Silenciar una capa',
      text: 'A veces conviene escuchar una capa sola. Con el botón «Silenciar» de cada celda, esa capa deja de sonar cuando usas «Reproducir todo».\n¡Pruébalo! Silencia una celda y reproduce todo, luego actívala de nuevo.',
      unlock: { mute: true },
      focus: 'celda-barra',
      task: { goal: 'Silencia una celda y escucha cómo cambia', check: (_c, x) => x.cells.some((c) => c.muted) },
    },
    {
      title: 'Actividad 1: caja y toms',
      text: 'Te agregué una tercera celda para otra capa: la caja y los toms. El tom grave es el 11, el medio es el 7 y el agudo es el 8.\nEscribe un patrón de 4 compases (16 tiempos) con la caja y al menos un tom. Usa rest para los silencios.',
      cells: [{ group: 'ritmo', title: 'Caja y toms', code: CAJA }],
      focus: 'codigo',
      task: {
        goal: 'Una celda nueva de 16 tiempos con caja (2) y un tom (7, 8 u 11)',
        check: (_c, x) => { const r = deGrupo(x, 'ritmo')[2]; if (!r || !r.ok) return false; const p = r.events.flatMap((e) => e.pitches); return casi(r.beats, 16) && p.includes(2) && p.some((n) => [7, 8, 11].includes(n)) },
      },
    },
    {
      title: 'Ritmo y melodía',
      text: 'El paralelismo también sirve para juntar ritmo y melodía. Ahora tienes una celda de batería y una de melodía; la melodía está en la pestaña Melodía.\nReproduce todo y escucha cómo se acompañan.',
      unlock: { tabs: ['ritmo', 'melodia'] },
      cells: [{ group: 'ritmo', title: 'Batería', code: BATERIA }, { group: 'melodia', title: 'Melodía', code: MELODIA }],
      replace: true,
      tab: 'melodia',
      focus: 'reproducir',
    },
    {
      title: 'Actividad final: una melodía para cada sección',
      text: 'Armé tres secciones de batería: cada una con 3 compases de patrón y 1 de break, o sea 16 tiempos.\nTu misión: escribir una melodía para cada sección en su celda de Melodía. Cada melodía debe durar también 16 tiempos, usar al menos 3 notas distintas y tener variables con nombres de nota.',
      cells: [
        { group: 'ritmo', title: 'Batería 1', code: seccion(1, PAT[0]) },
        { group: 'melodia', title: 'Melodía 1', code: melodiaVacia(1) },
        { group: 'ritmo', title: 'Batería 2', code: seccion(2, PAT[1]) },
        { group: 'melodia', title: 'Melodía 2', code: melodiaVacia(2) },
        { group: 'ritmo', title: 'Batería 3', code: seccion(3, PAT[2]) },
        { group: 'melodia', title: 'Melodía 3', code: melodiaVacia(3) },
      ],
      replace: true,
      tab: 'melodia',
      focus: 'codigo',
      task: {
        goal: 'Tres melodías de 16 tiempos, con 3 notas distintas y variables',
        check: (_c, x) => { const m = deGrupo(x, 'melodia'); return m.length >= 3 && m.slice(0, 3).every((c) => c.ok && casi(c.beats, 16) && notasDistintas(c) >= 3 && numVars(c.code) >= 3) },
      },
    },
    {
      title: 'Ordenar las secciones',
      text: 'Ahora que tienes tres secciones, hay que decidir cuándo suena cada una. Para eso existe la vista Arreglo (arriba).\nAhí cada celda tiene un compás de inicio. Haz que la sección 2 empiece en el compás 5 y la sección 3 en el compás 9. Así suenan una después de otra.',
      unlock: { views: true },
      task: {
        goal: 'Batería 2 y Melodía 2 en el compás 5; Batería 3 y Melodía 3 en el compás 9',
        check: (_c, x) => x.cells.length >= 6 && [5, 5, 9, 9].every((b, i) => x.cells[i + 2].startBar === b),
      },
    },
    {
      title: '¡Terminaste!',
      text: '¡Lo lograste! Bingo ya tiene su banda. Hoy aprendiste que varias celdas pueden sonar a la vez, y que la vista Arreglo ordena cuándo entra cada una.\nCon «Reproducir todo» escucha la canción completa de tres secciones.',
      imagen: 'bingo.gif',
    },
  ],
}
