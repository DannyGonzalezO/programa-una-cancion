import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { casi, cuentaFor, playsFueraDeFor, tieneFor, numVars, notasDistintas, type Lesson, type TaskCell } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// Hilo de la clase: la canción de Bingo (una melodía de 4 compases que suena de fondo) necesita un beat que la acompañe.
// El beat lo crean los estudiantes (con el pad y la grabación, o escribiéndolo) y toda la clase parte de ese beat.

const GOLPES = 'play(hihat, 0.5)\nplay(hihat, 0.5)\nplay(bombo, 0.5)\nplay(hihat, 0.5)\nplay(hihat, 0.5)\nplay(hihat, 0.5)\nplay(caja, 0.5)\nplay(hihat, 0.5)\n'
const SONIDOS = 'bombo = 0\ncaja = 2\nhihat = 4\n\n'
const EJEMPLO = '# Un beat de ejemplo: 1 compás = 4 tiempos (8 golpes de 0.5)\n' + SONIDOS + GOLPES
const VACIO = '# Tu beat de 1 compás (4 tiempos)\n# Toca el pad, o escribe líneas play(sonido, duración)\n'
const MELODIA = '# La canción de Bingo: 16 tiempos (4 compases)\ndo = 72\nmi = 76\nsol = 79\nla = 81\n\nfor i in range(2):\n    play(do, 1)\n    play(mi, 1)\n    play(sol, 1)\n    play(mi, 1)\n    play(la, 2)\n    play(sol, 1)\n    play(mi, 1)\n'
const ind = (t: string) => t.split('\n').filter((l) => l.trim() !== '').map((l) => '    ' + l).join('\n') + '\n'
const BREAK = '\n# El break: un compás distinto, sin sangría (suena una sola vez)\n'

/** El beat que dejó el estudiante en la actividad 1 (o el de ejemplo, si no hay), dentro de un for. */
const enFor = (n: string, snap: (paso: number) => string | undefined, extra = '') =>
  `# Tu beat dentro de un for\nfor i in range(${n}):\n` + ind(snap(PASO_BEAT) ?? GOLPES) + extra

const PASO_BEAT = 5 // posición de la actividad 1 (crear el beat)

/** Notas (en orden) que suenan entre dos tiempos de la celda. */
const bloque = (c: TaskCell, desde: number, hasta: number) => c.events.filter((e) => e.start >= desde && e.start < hasta).map((e) => e.pitches.join('.')).join(' ')

const base = { ...MINIMO, editor: true, roll: false, instrument: false, cellPlay: true, tabs: ['ritmo'] as Group[] }

export const CLASE2: Lesson = {
  n: 2,
  name: 'Clase 2: Ritmos y bucles',
  activity: 'Clase 2: Ritmos y bucles',
  base,
  // la primera celda es el beat del estudiante; la segunda, la melodía de Bingo (suena con «Reproducir todo» y de fondo al grabar)
  project: () => ({
    bpm: 120,
    cells: [newCell('ritmo', 1, { title: 'Mi beat', code: VACIO }), newCell('melodia', 1, { title: 'Melodía de Bingo', code: MELODIA })],
  }),
  steps: [
    {
      title: 'Otra vez yo',
      text: '¡Volviste! Qué alivio... Tengo otro problema, y esta vez no es mío.\nMis amigos me cuentan que alguien necesita ayuda con el ritmo, y como tú ya sabes escribir en mi idioma de letras y números, pensé en ti.',
    },
    {
      title: 'Conoce a Bingo',
      text: 'Él es Bingo, un gato baterista. Toca desde que era un gatito, pero tiene un problema: tiene que acompañar una canción en un show y no tiene ningún beat preparado. Y con esas patitas, escribir código se le hace difícil.\n¿Lo ayudamos?',
      imagen: 'bingo.gif',
    },
    {
      title: 'La canción de Bingo',
      text: 'Esta es la canción que Bingo tiene que acompañar. Es una melodía de 4 compases, que equivalen a 16 tiempos. Apriétale a «Reproducir todo» y escúchala: le falta la batería.',
      focus: 'reproducir',
    },
    {
      title: 'La batería de Bingo',
      text: 'Esta es su batería, pero en versión virtual. Cada tambor tiene un número: el bombo es el 0, la caja es el 2 y el hi-hat (los platillos chiquitos) es el 4.\nPrueba tocarla con el mouse o con el teclado del computador.',
      focus: 'instrumento',
      unlock: { instrument: true },
    },
    {
      title: 'Un beat de ejemplo',
      text: 'Bingo me mostró un beat de ejemplo. Un beat es un patrón de golpes que se repite. Este tiene 8 golpes de 0.5 tiempos: en total son 4 tiempos, o sea, un compás.\nPrimero van tres variables con el nombre de cada tambor, y después los golpes, de arriba hacia abajo. Escúchalo con «Reproducir todo»: acompaña a la melodía, pero ¡solo un ratito!',
      focus: 'codigo',
      unlock: { roll: true },
      code: EJEMPLO,
    },
    {
      title: 'Actividad 1: crea el beat de Bingo',
      text: 'Ahora crea el tuyo, desde cero. Puedes escribir líneas play, o tocar el pad: entra al «Laboratorio» de la celda, aprieta «● Grabar», toca el beat sobre la melodía (se cuentan 4 tiempos antes), detén la grabación y usa «Agregar al final del código».\nTu beat debe durar exactamente 4 tiempos, con al menos 4 golpes y 2 tambores distintos. Si termina antes, agrega un rest al final.',
      focus: 'codigo',
      code: VACIO,
      unlock: { labMode: true },
      task: { goal: 'Un beat de 4 tiempos, con al menos 4 golpes y 2 tambores distintos', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 4) && c.events.length >= 4 && notasDistintas(c) >= 2 && !tieneFor(c.code) } },
    },
    {
      title: 'Se acaba el beat',
      text: 'Escúchalo con la melodía usando «Reproducir todo»: tu beat dura 1 compás, ¡y la canción dura 4! Cuando se acaba, Bingo se queda sin acompañamiento...\nHay que repetirlo.',
      focus: 'reproducir',
    },
    {
      title: 'Actividad 2: repítelo cuatro veces',
      text: 'La melodía dura 16 tiempos, así que tu beat también tiene que durar 16. Copia tus líneas play tres veces más, una debajo de otra, hasta que dure 16 tiempos. Todavía sin for: así vemos cuánto cuesta.',
      focus: 'codigo',
      unlock: { lineCount: true },
      task: { goal: 'Haz que tu beat dure 16 tiempos, sin usar for', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 16) && !tieneFor(c.code) } },
    },
    {
      title: '¡Cuántas líneas!',
      text: 'Fíjate en el contador que apareció bajo tu código: para repetir cuatro veces el mismo compás necesitaste muchísimas líneas. Bingo ya se quedó dormido de aburrimiento...\n¿Y si el computador pudiera repetir por nosotros? Para eso existe el ciclo for.',
      focus: 'codigo',
      imagen: 'bingo.gif',
    },
    {
      title: 'El ciclo for',
      text: 'Con for le decimos al computador: «repite esto N veces». La línea for i in range(2): significa «hazlo 2 veces».\nTodo lo que está con sangría (corrido a la derecha) debajo del for es lo que se repite. Aquí está el beat de ejemplo repetido 2 veces con un for: reprodúcelo y fíjate en cuánto se ahorra.',
      focus: 'codigo',
      code: '# Ejemplo: el beat de ejemplo, repetido 2 veces con un for\n' + SONIDOS + 'for i in range(2):\n' + ind(GOLPES),
    },
    {
      title: 'Actividad 3: tu primer for',
      text: 'Ahora hazlo con tu beat. Volví tu código a como lo escribiste en la Actividad 1, con un solo compás. Escribe tú mismo la línea for i in range(4): encima de tus líneas play, y dale sangría (4 espacios) a cada una para que queden dentro del for. Mira el contador de líneas: ¿cuánto ahorraste?',
      focus: 'codigo',
      code: (snap) => snap(PASO_BEAT) ?? EJEMPLO,
      task: { goal: 'Escribe un for que repita tu beat 4 veces (16 tiempos)', check: (_c, x) => x.cells[0].ok && tieneFor(x.cells[0].code) && casi(x.cells[0].beats, 16) },
    },
    {
      title: 'El break',
      text: 'Bingo despertó con una idea: si el beat suena siempre igual, la gente se aburre. Necesita un break: un compás distinto que aparece después de repetir el patrón, como un fill de batería. Aquí el patrón se repite 3 compases y el break es el cuarto: 4 compases, justo lo que dura la melodía.\nEn código, el break se escribe después del for y SIN sangría: así suena una sola vez, cuando el for termina.',
      focus: 'codigo',
      code: '# Ejemplo: el patrón 3 veces y, después del for, un break\n' + SONIDOS + 'for i in range(3):\n' + ind(GOLPES) + BREAK + 'play(bombo, 0.5)\nplay(bombo, 0.5)\nplay(caja, 1)\nplay(caja, 0.5)\nplay(caja, 0.5)\nplay(caja, 1)\n',
      imagen: 'bingo.gif',
    },
    {
      title: 'Actividad 4: patrón y break',
      text: 'Ahora hazlo con tu beat: un for que lo repita 3 veces y, después, un break de 1 compás (distinto al patrón, y sin sangría), con otros tambores o silencios con rest. Así tendrás 4 compases: 16 tiempos, justo lo que dura la melodía.',
      focus: 'codigo',
      code: (snap) => enFor('   ', snap, BREAK),
      task: { goal: 'Patrón con for (3 compases) + break (1 compás) = 16 tiempos', check: (_c, x) => { const c = x.cells[0]; return c.ok && tieneFor(c.code) && casi(c.beats, 16) && playsFueraDeFor(c.code) >= 1 && bloque(c, 12, 16) !== bloque(c, 0, 4) } },
    },
    {
      title: 'Actividad final: la canción de Bingo',
      text: 'La canción de Bingo tiene tres partes, y ahora la melodía se repite tres veces. En cada parte quiere un ritmo distinto. Crea su línea rítmica: tres secciones, cada una con su propio patrón de 3 compases con for, y su break de 1 compás. Puedes partir de tu beat y cambiarlo.\nUsa variables para los nombres de los tambores y escribe comentarios (líneas que empiezan con #) para no perderte. Todo debe durar 48 tiempos.',
      focus: 'codigo',
      code: '# Define tus variables de sonido aquí:\nbombo = 0\ncaja = 2\nhihat = 4\n\n# --- Sección 1 ---\n# Patrón 1: for i in range(3):\n\n# Break 1:\n\n# --- Sección 2 ---\n# Patrón 2: for i in range(3):\n\n# Break 2:\n\n# --- Sección 3 ---\n# Patrón 3: for i in range(3):\n\n# Break 3:\n',
      cellPatch: [{}, { repeat: 3 }],
      unlock: { loop: true, sound: true },
      task: { goal: 'Tres secciones (for + break) con variables: 48 tiempos', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 48) && cuentaFor(c.code) >= 3 && numVars(c.code) >= 3 } },
    },
    {
      title: '¡Gracias!',
      text: '¡Lo lograste! Bingo está feliz: tiene beat, tiene break y tiene canción. Hoy aprendiste a repetir con for y a cambiar el patrón con un break.\nCon menos líneas lograste mucha más música. Y dice Bingo que, si quieres, ahora le falta una banda...',
      imagen: 'bingo.gif',
    },
  ],
}
