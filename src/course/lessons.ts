import { newCell } from '../project/store'
import { MINIMO } from './features'
import { firstArgs, notes, numVars, valor, type Lesson } from './kit'
import { CLASE2 } from './clases/clase2'
import { CLASE3 } from './clases/clase3'
import { CLASE4 } from './clases/clase4'
import { CLASE5 } from './clases/clase5'

export { featuresAt, extrasAt } from './kit'
export type { Lesson, LessonStep, Focus } from './kit'

const EJ_SECUENCIA = '# Una melodía simple\nplay(65, 1)\nplay(64, 1)\nplay(62, 1)\nplay(60, 1)\nplay(60, 1)\n'
const EJ_VARIABLES = '# Ahora con variables\nfa4 = 65\nmi4 = 64\nre4 = 62\ndo4 = 60\n\n\nplay(fa4, 1)\nplay(mi4, 1)\nplay(re4, 1)\nplay(do4, 1)\nplay(do4, 1)\n'
const EJ_DURACION = '# Cambia las duraciones usando variables\ndo = 60\nmi = 64\nsol = 67\n\nplay(do, 1)\nplay(mi, 1)\nplay(sol, 2)\n'
const EJ_ESTRELLITA =
  'corta = 0.5\nnormal = 1\nlarga = 2\n\nplay(73, corta)\nplay(69, corta)\nplay(71, corta)\nplay(73, normal)\nrest(normal)\n\n' +
  'play(73, normal)\nplay(71, normal)\nplay(69, normal)\nplay(66, normal)\n\n' +
  'play(69, normal)\nplay(71, normal)\nplay(69, normal)\nplay(66, normal)\nplay(64, larga)\n'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
export const LESSONS: Record<number, Lesson> = {
  1: {
    n: 1,
    name: 'Clase 1: Variables y Notas',
    activity: 'Clase 1: Mis primeras notas',
    base: MINIMO,
    project: () => ({
      bpm: 127,
      cells: [newCell('melodia', 1, { title: 'Mis primeras notas', code: 'play(60, 1)\n' })],
    }),
    steps: [
      {
        title: '¡Ayuda!',
        robotGif: 'cabeza.gif',
        text: '¡Ayuda! Mi nombre es **Bot Lennon**. Yo era un gran músico en tu mundo, pero me encerraron en este cuerpo metálico y ahora solo veo letras y números. Lo único que quiero es hacer música, ¡Ayúdenme si pueden!',
      },
      {
        title: 'Una ayudita de mis amigos',
        robotGif: 'mirando.gif',
        text: 'Aún sin lentes, puedo ver un poco de tu mundo... ¡Oh! Veo a unos amigos míos que te pueden ayudar: Danny, Fabián, Javiera, Martina, Ramiro. Si tienes problemas, o te faltan ideas, seguro mis amigos podrán darte una mano, **¡no dudes en preguntarles!**',
      },
      {
        title: 'La celda de código',
        robotGif: 'caminando.gif',
        text: 'Acá es donde veo todas esas letras y números, si no me equivoco, son parte de un lenguaje llamado **Python**. Tú deberías poder escribir cosas ahí.\nPor ahora, alguien dejó esta línea, me pregunto para qué será.',
        unlock: { editor: true },
        focus: 'codigo',
      },
      {
        title: 'Imagina la música',
        robotGif: 'caminando.gif',
        text: 'Imaginemos que podemos ver la música. Acá [[cada bloque es una nota. Mientras más arriba, es un sonido más agudo; mientras más a la derecha, más tarde suena]]. ¡Hay también un pianito como referencia para las notas! Llamemos esto: **"piano roll"**',
        unlock: { roll: true },
        focus: 'piano-roll',
      },
      {
        title: '¡Piano!',
        probar: ['piano'],
        robotGif: 'mirando.gif',
        text: 'Ya me caes bien. Te mostraré algo que tenía oculto... **¡Un piano virtual!** Lamentablemente yo no puedo tocarlo, pero tú seguro que sí. [[Prueba tocarlo con el mouse o con el teclado del computador. Cada tecla tiene un número asociado a su nota, y con las flechas ↑ ↓ cambias de octava.]]',
        unlock: { instrument: true },
        focus: 'instrumento',
      },
      {
        title: 'Reproducir la celda',
        probar: ['celda'],
        robotGif: 'cabeza.gif',
        text: 'Ya quiero escuchar algo. Aprieta **"Reproducir celda"** y [[escuchemos cómo suena esa línea de código]].',
        unlock: { cellPlay: true },
        focus: 'celda-barra',
      },
      {
        title: 'Actividad 1: los tonos',
        robotGif: 'boombox.gif',
        text: '¡Música! Al parecer, la línea `play(60, 1)` toca una nota. [[El primer número que aparece, el 60, debe ser el tono: qué tan grave o agudo es el sonido]].\nCámbialo por otros números entre 48 y 84 y vuelve a reproducir para que notemos la diferencia.',
        focus: 'codigo',
        code: 'play(60, 1)\n',
        task: { goal: 'Cambia el 60 por otro tono', check: (c) => firstArgs(c).some(([n]) => /^\d+$/.test(n) && n !== '60') },
      },
      {
        title: 'Los tonos pueden ser números',
        probar: ['sonar'],
        robotGif: 'mirando.gif',
        text: 'Interesante... Si los tonos son números, **¡entonces se pueden sumar y restar!** [[Cada número sube una tecla del piano: el 60 es un do, el 61 es la tecla de al lado, el 62 es un re...]]\n[[En vez de escribir 64, puedes escribir 60 + 4, y suena igual. Fíjate en este ejemplo y reprodúcelo.]]',
        focus: 'codigo',
        code: '# Los tonos también se pueden sumar y restar\nplay(60, 1)\nplay(60 + 2, 1)\nplay(60 + 4, 1)\nplay(65 - 1, 1)\n',
      },
      {
        title: 'Actividad 2: la duración',
        robotGif: 'mirando.gif',
        text: 'Ya veo... [[El segundo número, el 1]], es la **duración**: [[cuántos tiempos suena la nota]].\nCámbialo por 2, por 0.5, o por lo que quieras. Observa cómo cambia el piano roll y dale a reproducir.',
        focus: 'codigo',
        code: 'play(60, 1)\n',
        task: { goal: 'Cambia la duración (el segundo número)', check: (c) => firstArgs(c).some(([, d]) => /^\d+(\.\d+)?$/.test(d) && d !== '1') },
      },
      {
        title: 'Una melodía',
        probar: ['sonar'],
        robotGif: 'caminando.gif',
        text: 'Si escribes varias líneas `play`, sonarán [[una después de la otra, de arriba hacia abajo en orden, una por una]]. O sea, con eso puedes armar **una melodía**.\nDéjame mostrarte un ejemplo...',
        focus: 'codigo',
        code: EJ_SECUENCIA,
      },
      {
        title: 'Actividad 3:  melodia y secuencia',
        text: 'Ahora tú: [[cambia los tonos, las duraciones, o el orden de las líneas.]] Hasta puedes agregar más notas. Reproduce y escucha cómo cambia la melodía.',
        focus: 'codigo',
        task: { goal: 'Modifica la melodía (al menos 3 notas)', check: (c) => notes(c) >= 3 && c.trim() !== EJ_SECUENCIA.trim() },
      },
      {
        title: 'Las variables',
        probar: ['sonar'],
        robotGif: 'caminando.gif',
        unlock: { guiaNotas: true },
        text: 'Escribir tantos números para tocar sonidos puede ser difícil de comunicar o recordar. Puede ser conveniente [[nombrar]] esos sonidos.\nEn música, a esos nombres les llamamos [[notas]]: do, re, mi... O también C, D, E... depende de la nomenclatura que les sea más familiar.\nEn la computación, se utilizan **variables**. Con las variables puedes nombrar cualquier cosa como quieras.\nEn este ejemplo, "mi" es definido como el número 64, así, cuando escribo `play(mi, 1)` va a ser [[lo mismo]] que `play(64, 1)`.',
        focus: 'codigo',
        code: 'mi = 64\nplay(mi, 1)\n',
      },
      {
        title: 'Variables en secuencia',
        probar: ['sonar'],
        robotGif: 'mirando.gif',
        text: 'Y [[puedo escribir tantas variables como quiera]], vean cómo queda mi melodía al usar variables.\nEn este ejemplo, el número que sigue al nombre de cada nota (el 4) corresponde a **la octava** de la nota. Puede ser mucha información, si tienes duda, [[¡levanta la mano!]]',
        focus: 'codigo',
        code: EJ_VARIABLES,
      },
      {
        title: 'Actividad 4: tus variables',
        robotGif: 'boombox.gif',
        text: 'Crea al menos [[3 variables]] con nombre de nota (por ejemplo sol = 67 y la = 69) y úsalas en una secuencia de `play()`.\nPuedes usar el instrumento virtual para encontrar los números.\nSi no sabes encontrar los nombres de las notas, puedes usar [[la guía]] presionando la Lupita que aparece abajo.\nPuedes usar la notación europea/clásica (nombres de las notas) o la anglosajona (letras).\nSi no recuerdas como escribir variables, puedes volver a los pasos anteriores, o levantar la mano.',
        focus: 'codigo',
        code: '# Crea tus variables aquí\n\n\n# Y úsalas aquí\n',
        task: { goal: 'Crea 3 variables y úsalas en play', check: (c) => numVars(c) >= 3 && firstArgs(c).filter(([n]) => /^[A-Za-z_]\w*$/.test(n)).length >= 3 },
      },
      {
        title: 'Actividad 5: duraciones con nombre',
        text: 'También puedes [[ponerle nombre a las duraciones]]. Crea variables como `corta = 0.5` y `larga = 2`, y úsalas como segundo valor de `play( , )`. Luego, puedes jugar modificando los valores de `corta` y `larga`, trata de que sean aún más cortos y más largos, y ve cómo cambia la melodía al reproducirla.',
        focus: 'codigo',
        code: EJ_DURACION,
        task: { goal: 'Usa una variable como duración', check: (c) => numVars(c) >= 1 && firstArgs(c).some(([, d]) => /^[A-Za-z_]\w*$/.test(d)) },
      },
      {
        title: 'Una melodía famosa',
        robotGif: 'cabeza.gif',
        text: 'Esta melodía la hizo un viejo amigo, me gustaría que vieras [[qué pasa si modificas sus variables un poco]]. Empieza cambiando los valores de `corta`, `normal` y `larga`, y dale a reproducir. Luego, puedes hacer lo que quieras, [[ponle notas nuevas, cambia las que ya tiene]], **explora lo que puedes hacer hasta ahora**.',
        focus: 'codigo',
        code: EJ_ESTRELLITA,
        task: { goal: 'Cambia el valor de "corta", "normal" o "larga" y reproduce', check: (c) => { const k = valor(c, 'corta'), n = valor(c, 'normal'), l = valor(c, 'larga'); return k !== undefined && n !== undefined && l !== undefined && (k !== '0.5' || n !== '1' || l !== '2') } },
      },
      {
        title: 'Actividad final: ¡tu melodía!',
        robotGif: 'boombox.gif',
        text: 'Es tu turno de sorprenderme con una melodía. Puedes [[buscar en internet]] una canción que te guste con sus notas, [[inventar una nueva]], o [[improvisar con el instrumento virtual]]. Lo importante es que **escribas una melodía con código**.\n\nPara ayudarte, se activó el botón **Loop** para que la melodía se repita cada vez que termina, y en la sección **Sonido** puedes elegir entre distintos tipos de sonidos para el teclado.',
        unlock: { loop: true, sound: true },
        focus: 'codigo',
        code: '# Escribe tu melodía abajo:\n',
        task: { goal: 'Escribe tu melodía (al menos 4 notas)', check: (c) => notes(c) >= 4 },
      },
      {
        title: 'El mañana nunca sabe',
        text: 'Eso es todo por hoy. Este mundo de letras y números parece más complejo de lo que pensaba. **¡Pero aún así se puede hacer música!**\nYa utilizamos [[variables y secuencias]] para crear [[notas y melodías]], ¿Qué descubriremos mañana? [[Aún no sabemos]]...',
      },
    ],
  },
  2: CLASE2,
  3: CLASE3,
  4: CLASE4,
  5: CLASE5,
}

/** Clases sin publicar: solo se abren con el código «borrador» en Configuración. */
export const BORRADORES = [4, 5]
