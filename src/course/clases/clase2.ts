import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { casi, cuentaFor, playsFueraDeFor, tieneFor, numVars, notasDistintas, type Lesson, type TaskCell } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// Hilo de la clase: la canción de Bingo (una melodía de 4 compases que suena de fondo) necesita un beat que la acompañe.
// El beat lo crean los estudiantes (con el pad y la grabación, o escribiéndolo) y toda la clase parte de ese beat.

const GOLPES = 'play(hihat, 0.5)\nplay(hihat, 0.5)\nplay(bombo, 0.5)\nplay(hihat, 0.5)\nplay(hihat, 0.5)\nplay(hihat, 0.5)\nplay(caja, 0.5)\nplay(hihat, 0.5)\n'
const SONIDOS = 'bombo = 0\ncaja = 2\nhihat = 4\n\n'
const EJEMPLO = '# Un beat de 4 tiempos\n' + SONIDOS + GOLPES
const VACIO = '# Tu beat de 1 compás (4 tiempos)\n# Toca el pad, o escribe líneas play(sonido, duración)\n'
const MELODIA = '# La canción de Bingo: 16 tiempos (4 compases)\ndo = 72\nmi = 76\nsol = 79\nla = 81\n\nfor i in range(2):\n    play(do, 1)\n    play(mi, 1)\n    play(sol, 1)\n    play(mi, 1)\n    play(la, 2)\n    play(sol, 1)\n    play(mi, 1)\n'
const ind = (t: string) => t.split('\n').filter((l) => l.trim() !== '').map((l) => '    ' + l).join('\n') + '\n'
const BREAK = '\n# El break: un compás distinto, sin sangría (suena una sola vez)\n'

/** El beat que dejó el estudiante en la actividad 1 (o el de ejemplo, si no hay), dentro de un for. */
const enFor = (n: string, snap: (paso: number) => string | undefined, extra = '') =>
  `# Tu beat dentro de un for\nfor i in range(${n}):\n` + ind(snap(PASO_BEAT) ?? GOLPES) + extra

const PASO_FOR = 10 // posición de la actividad 3 (tu primer for)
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
      title: 'Otra ayudita de mis amigos',
      robotGif: 'cabeza.gif',
      text: '¿Qué pensarías si fueras a ver a una banda y el batero no llevara bien el ritmo?\nSeguramente nada bueno, por eso, necesito tu ayuda...',
    },
    {
      title: '¡Bingo!',
      robotGif: 'mirando.gif',
      text: 'Él es **Bingo Spurr**, el gato baterista. Toca desde que era un gatito, pero tiene un problema: tiene que acompañar una canción en un show virtual, y no sabe cómo hacer música solamente con código. ¡Necesita nuestra ayuda!',
      imagen: 'bingo.gif',
    },
    {
      title: 'Canción sin ritmo',
      probar: ['todo'],
      robotGif: 'cabeza.gif',
      text: 'Esta es la canción que Bingo tiene que acompañar. [[Es una melodía de 4 compases, que equivalen a 16 tiempos]].\n**Apriétale a "Reproducir todo" y escúchala: le falta la batería.**',
      focus: 'reproducir',
    },
    {
      title: 'La batería de Bingo',
      probar: ['bateria'],
      robotGif: 'boombox.gif',
      text: 'Esta es su batería, pero en versión virtual. [[Cada tambor tiene un número: el bombo es el 0, la caja es el 2 y el hi-hat es el 4.]]\n**Prueba sus sonidos con el mouse o con el teclado del computador.**',
      focus: 'instrumento',
      unlock: { instrument: true },
    },
    {
      title: 'Ejemplo de beat',
      probar: ['todo'],
      robotGif: 'mirando.gif',
      text: 'Acá llamaremos **beat** a un [[patrón de sonidos rítmicos que se repite]]. Este tiene 8 sonidos de 0.5 tiempos: en total son 4 tiempos, o sea, un compás (¡mientras estemos en 4/4!).\nPrimero van tres variables con el nombre de cada tambor utilizado, y después los sonidos, de arriba hacia abajo. Escúchalo con "Reproducir todo".',
      focus: 'codigo',
      unlock: { roll: true },
      code: EJEMPLO,
    },
    {
      title: 'Actividad 1: ¡Beat!',
      robotGif: 'boombox.gif',
      text: 'Llegó el momento, hay que acompañar la melodía de fondo. Dale a **"Reproducir todo"** y a **"Loop"**, [[mientras suene la melodía, prueba sonidos y ritmos con la batería virtual]], cuando vayas quedando conforme con el sonido, [[empieza a escribir código con líneas play.]]\nTu beat debe durar exactamente [[4 tiempos, con al menos 4 golpes y 2 tambores distintos]]. Recuerda que para agregar pausas, puedes usar rest(1), donde el 1 lo puedes cambiar por el tiempo que estimes conveniente.',
      focus: 'codigo',
      code: VACIO,
      unlock: { loop: true },
      task: { goal: 'Un beat de 4 tiempos, con al menos 4 golpes y 2 tambores distintos', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 4) && c.events.length >= 4 && notasDistintas(c) >= 2 && !tieneFor(c.code) } },
    },
    {
      title: '¿Eso es todo?',
      robotGif: 'cabeza.gif',
      text: 'El ritmo que te pedí solo dura 4 tiempos, ¡pero la melodía dura 16! [[Sería bueno repetir lo que ya escribiste 4 veces...]] ¿Cómo se hace eso?',
      focus: 'reproducir',
    },
    {
      title: 'Actividad 2: Una después de la otra',
      robotGif: 'caminando.gif',
      text: 'Entonces, si lo que hiciste dura 4 tiempos, y queremos que dure 16, hay que [[copiar y pegar tu código hasta que se repita 4 veces]], una debajo de la otra. ¿Suena lógico, cierto? Veamos cómo resulta...',
      focus: 'codigo',
      unlock: { lineCount: true },
      task: { goal: 'Haz que tu beat dure 16 tiempos, sin usar for', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 16) && !tieneFor(c.code) } },
    },
    {
      title: 'Demasiadas líneas',
      robotGif: 'mirando.gif',
      text: 'Veo algo abajo de tu celda de código... Es un **contador de líneas**. Si copiaste y pegaste lo mismo 4 veces, podrás ver que [[son muchas líneas]]. Seguramente hay una manera más amigable de hacer esto.',
      focus: 'codigo',
    },
    {
      title: 'El ciclo for',
      probar: ['sonar'],
      robotGif: 'cabeza.gif',
      text: '[[BZZzT- ouch!]] `mE Acaban de cargar... información.... computacional......`\n¡For! For... for... El **ciclo "for"** es una forma de decirle al computador "repite esto N veces". Por ejemplo, la línea `for i in range(2):` significa "haz lo que sigue 2 veces".\n[[Todo lo que está debajo del for es lo que se repite]]. Aquí está el beat de ejemplo repetido 2 veces con un for: reprodúcelo. ¡Se ve un poco mejor!',
      focus: 'codigo',
      code: '# Ejemplo: el beat de ejemplo, repetido 2 veces con un for\n' + SONIDOS + 'for i in range(2):\n' + ind(GOLPES),
    },
    {
      title: 'Actividad 3: For No One',
      text: 'Volvemos a tu beat original. Escribe tú mismo la línea `for i in range(4):` encima de tus líneas play, y dale sangría (con la tecla Tab) a cada una para que queden dentro del for. Fíjate en la cantidad de líneas en comparación a la actividad anterior.',
      focus: 'codigo',
      code: (snap) => snap(PASO_BEAT) ?? EJEMPLO,
      task: { goal: 'Escribe un for que repita tu beat 4 veces (16 tiempos)', check: (_c, x) => x.cells[0].ok && tieneFor(x.cells[0].code) && casi(x.cells[0].beats, 16) },
    },
    {
      title: 'Break',
      probar: ['sonar'],
      robotGif: 'boombox.gif',
      text: 'La banda de Bingo ensayó la canción, pero sus compañeros no quedaron conformes, lo encontraron muy repetitivo...\n¡Necesita un break! **Un break** [[es un compás distinto que aparece después de repetir el patrón]], como un fill de batería. Aquí [[el patrón se repite 3 compases y el break es el cuarto]]: 4 compases, justo lo que dura la melodía.\nEn código, [[el break se escribe después del for y sin sangría]]. Es decir queda fuera del ciclo, así [[suena una sola vez, cuando lo que se repite dentro del `for` termina]].',
      focus: 'codigo',
      code: '# Ejemplo: el patrón 3 veces y, después del for, un break\n' + SONIDOS + 'for i in range(3):\n' + ind(GOLPES) + BREAK + 'play(bombo, 0.5)\nplay(bombo, 0.5)\nplay(caja, 1)\nplay(caja, 0.5)\nplay(caja, 0.5)\nplay(caja, 1)\n',
      imagen: 'bingo.gif',
    },
    {
      title: 'Actividad 4: ¡Dame un break!',
      robotGif: 'mirando.gif',
      text: 'Ahora sí que sí: Con tu beat anterior, haz un `for` que lo [[repita 3 veces]] y, después, un [[break de 1 compás]] (distinto al patrón, y sin sangría), con otro ritmo y sonidos. Así [[tendrás 4 compases: 16 tiempos, justo lo que dura la melodía.]]',
      focus: 'codigo',
      code: (snap) => (snap(PASO_FOR) !== undefined ? snap(PASO_FOR)!.trimEnd() + '\n' + BREAK : enFor('   ', snap, BREAK)), // parte de tu for de la actividad 3
      task: { goal: 'Patrón con for (3 compases) + break (1 compás) = 16 tiempos', check: (_c, x) => { const c = x.cells[0]; return c.ok && tieneFor(c.code) && casi(c.beats, 16) && playsFueraDeFor(c.code) >= 1 && bloque(c, 12, 16) !== bloque(c, 0, 4) } },
    },
    {
      title: 'Actividad final: La canción',
      robotGif: 'boombox.gif',
      text: 'A la banda de Bingo le gustó cómo va quedando, y crearon dos secciones nuevas para la canción. [[En cada parte quieren un ritmo distinto]]. Crea su línea rítmica: tres secciones, [[cada una con su propio patrón de 3 compases con for, y su break de 1 compás.]] Puedes partir de tu beat y cambiarlo.\nUsa variables para los nombres de los tambores y escribe comentarios (líneas que empiezan con #) para no perderte. Todo debe durar, en total, 48 tiempos.',
      focus: 'codigo',
      code: '# Define tus variables de sonido aquí:\nbombo = 0\ncaja = 2\nhihat = 4\n\n# --- Sección 1 ---\n# Patrón 1: for i in range(3):\n\n# Break 1:\n\n# --- Sección 2 ---\n# Patrón 2: for i in range(3):\n\n# Break 2:\n\n# --- Sección 3 ---\n# Patrón 3: for i in range(3):\n\n# Break 3:\n',
      cellPatch: [{}, { repeat: 3 }],
      unlock: { sound: true },
      task: { goal: 'Tres secciones (for + break) con variables: 48 tiempos', check: (_c, x) => { const c = x.cells[0]; return c.ok && casi(c.beats, 48) && cuentaFor(c.code) >= 3 && numVars(c.code) >= 3 } },
    },
    {
      title: "It's getting better",
      text: '**Bingo**, aún en este mundo virtual, pudo hacer valer su talento y darle ritmo a la melodía de sus compañeros. Hoy aprendiste a repetir instrucciones con ciclos `for` y a cambiar un patrón con un [[break]].\n¡Bingo me dice que te da las gracias, espera verte pronto!',
      imagen: 'bingo.gif',
    },
  ],
}
