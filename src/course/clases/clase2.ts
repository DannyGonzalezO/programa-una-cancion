import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { casi, cuentaFor, playsFueraDeFor, tieneFor, numVars, type Lesson, type TaskCell } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.

const GOLPES = 'play(hihat, 0.5)\nplay(hihat, 0.5)\nplay(bombo, 0.5)\nplay(hihat, 0.5)\nplay(hihat, 0.5)\nplay(hihat, 0.5)\nplay(caja, 0.5)\nplay(hihat, 0.5)\n'
const SONIDOS = 'bombo = 0\ncaja = 2\nhihat = 4\n\n'
const BEAT = '# Un compás de batería: 8 golpes de 0.5 tiempos = 4 tiempos\n' + SONIDOS + GOLPES
const con_for = (n: string) => '# El mismo beat, pero con un for\n' + SONIDOS + `for i in range(${n}):\n` + GOLPES.split('\n').filter(Boolean).map((l) => '    ' + l).join('\n') + '\n'
const BREAK = '\n# El break: un compás distinto, sin sangría (suena una sola vez)\n'

/** Notas (en orden) que suenan entre dos tiempos de la celda. */
const bloque = (c: TaskCell, desde: number, hasta: number) => c.events.filter((e) => e.start >= desde && e.start < hasta).map((e) => e.pitches.join('.')).join(' ')

const base = { ...MINIMO, editor: true, roll: false, instrument: false, cellPlay: true, tabs: ['ritmo'] as Group[] }

export const CLASE2: Lesson = {
  n: 2,
  name: 'Clase 2: Ritmos y bucles',
  activity: 'Clase 2: Ritmos y bucles',
  base,
  project: () => ({ bpm: 120, cells: [newCell('ritmo', 1, { title: 'Mi primer beat', code: BEAT })] }),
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
      title: 'La batería de Bingo',
      text: 'Esta es su batería, pero en versión virtual. Cada tambor tiene un número: el bombo es el 0, la caja es el 2 y el hi-hat (los platillos chiquitos) es el 4.\nPrueba tocarla con el mouse o con el teclado del computador.',
      focus: 'instrumento',
      unlock: { instrument: true },
    },
    {
      title: 'El beat de Bingo',
      text: 'Bingo me mostró el beat que quiere. Un beat es un patrón de golpes que se repite. Este tiene 8 golpes de 0.5 tiempos: en total son 4 tiempos, o sea, un compás.\nPrimero van tres variables con el nombre de cada tambor, y después los golpes, de arriba hacia abajo. Reprodúcelo y escucha.',
      focus: 'codigo',
      unlock: { roll: true },
    },
    {
      title: 'Actividad 1: cuatro compases',
      text: 'Un solo compás se le queda cortito a Bingo: su canción necesita que el beat dure 4 compases, o sea, 16 tiempos.\nCopia los 8 golpes tres veces más, uno debajo del otro. Mira cómo crece tu código.',
      focus: 'codigo',
      code: BEAT,
      unlock: { lineCount: true },
      task: { goal: 'Haz que el beat dure 16 tiempos, sin usar for', check: (_c, x) => x.cells[0].ok && casi(x.cells[0].beats, 16) && !tieneFor(x.cells[0].code) },
    },
    {
      title: '¡Cuántas líneas!',
      text: 'Fíjate en el contador que apareció bajo tu código: para repetir cuatro veces el mismo compás necesitaste muchísimas líneas. Bingo ya se quedó dormido de aburrimiento...\n¿Y si el computador pudiera repetir por nosotros? Para eso existe el ciclo for.',
      focus: 'codigo',
      imagen: 'bingo.gif',
    },
    {
      title: 'El ciclo for',
      text: 'Con for le decimos al computador: «repite esto N veces». La línea for i in range(4): significa «hazlo 4 veces».\nTodo lo que está con sangría (corrido a la derecha) debajo del for es lo que se repite. Reproduce el ejemplo: ¡son 4 compases con muchas menos líneas!',
      focus: 'codigo',
      code: con_for('4'),
    },
    {
      title: 'Actividad 2: tu primer for',
      text: 'Ahora hazlo tú. Completa el número que falta dentro de range( ) para que el beat de Bingo se repita 4 veces. Mira el contador de líneas: ¿cuánto ahorraste?',
      focus: 'codigo',
      code: con_for('    '),
      task: { goal: 'Completa range( ) para que dure 16 tiempos usando for', check: (_c, x) => x.cells[0].ok && tieneFor(x.cells[0].code) && casi(x.cells[0].beats, 16) },
    },
    {
      title: 'El break',
      text: 'Bingo despertó con una idea: si el beat suena siempre igual, la gente se aburre. Necesita un break: un compás distinto que aparece después de repetir el patrón, como un fill de batería.\nEn código, el break se escribe después del for y SIN sangría: así suena una sola vez, cuando el for termina.',
      focus: 'codigo',
      code: con_for('1') + BREAK + 'play(bombo, 0.5)\nplay(bombo, 0.5)\nplay(caja, 1)\nplay(caja, 0.5)\nplay(caja, 0.5)\nplay(caja, 1)\n',
      imagen: 'bingo.gif',
    },
    {
      title: 'Actividad 3: el break de Bingo',
      text: 'Escribe un break de un compás (4 tiempos) debajo del patrón. Recuerda: sin sangría. Puedes usar otros tambores: caja, toms, platillos… ¡y también rest para dejar silencios!',
      focus: 'codigo',
      code: con_for('1') + BREAK,
      task: { goal: 'Agrega un break de 1 compás, distinto al patrón', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 8) && playsFueraDeFor(c.code) + (c.code.match(/^rest\(/gm) ?? []).length >= 2 && bloque(c, 0, 4) !== bloque(c, 4, 8) } },
    },
    {
      title: 'Actividad 4: patrón y break',
      text: 'Ahora todo junto, como lo toca Bingo: un for que repita el patrón 3 veces y, después, un break de 1 compás. Así tendrás 4 compases: 16 tiempos.',
      focus: 'codigo',
      code: con_for('   ') + BREAK,
      task: { goal: 'Patrón con for (3 compases) + break (1 compás) = 16 tiempos', check: (_c, x) => { const c = x.cells[0]; return c.ok && tieneFor(c.code) && casi(c.beats, 16) && playsFueraDeFor(c.code) >= 1 && bloque(c, 12, 16) !== bloque(c, 0, 4) } },
    },
    {
      title: 'Actividad final: la canción de Bingo',
      text: 'Bingo tiene tres partes en su canción, y en cada una quiere un ritmo distinto. Crea su línea rítmica: tres secciones, cada una con su propio patrón de 3 compases con for, y su break de 1 compás.\nUsa variables para los nombres de los tambores y escribe comentarios (líneas que empiezan con #) para no perderte. Todo debe durar 48 tiempos.',
      focus: 'codigo',
      code: '# Define tus variables de sonido aquí:\nbombo = 0\ncaja = 2\nhihat = 4\n\n# --- Sección 1 ---\n# Patrón 1: for i in range(3):\n\n# Break 1:\n\n# --- Sección 2 ---\n# Patrón 2: for i in range(3):\n\n# Break 2:\n\n# --- Sección 3 ---\n# Patrón 3: for i in range(3):\n\n# Break 3:\n',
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
