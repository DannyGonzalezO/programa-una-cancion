import { newCell } from '../project/store'
import { MINIMO } from './features'
import { count, firstArgs, notes, numVars, valor, type Lesson } from './kit'
import { CLASE2 } from './clases/clase2'
import { CLASE3 } from './clases/clase3'

export { featuresAt, extrasAt } from './kit'
export type { Lesson, LessonStep, Focus } from './kit'

const EJ_SECUENCIA = '# Una melodía simple\nplay(60, 1)\nplay(62, 1)\nplay(64, 1)\nplay(60, 1)\n'
const EJ_VARIABLES = '# Ahora con variables\ndo = 60\nre = 62\nmi = 64\n\nplay(do, 1)\nplay(re, 1)\nplay(mi, 1)\nplay(do, 1)\n'
const EJ_DURACION = '# Cambia las duraciones usando variables\ndo = 60\nmi = 64\nsol = 67\n\nplay(do, 1)\nplay(mi, 1)\nplay(sol, 2)\n'
const EJ_ESTRELLITA =
  '# Estrellita, ¿dónde estás?\ndo = 60\nre = 62\nmi = 64\nfa = 65\nsol = 67\nla = 69\ncorta = 1\nlarga = 2\n\n' +
  'play(do, corta)\nplay(do, corta)\nplay(sol, corta)\nplay(sol, corta)\nplay(la, corta)\nplay(la, corta)\nplay(sol, larga)\n' +
  'play(fa, corta)\nplay(fa, corta)\nplay(mi, corta)\nplay(mi, corta)\nplay(re, corta)\nplay(re, corta)\nplay(do, larga)\n'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
export const LESSONS: Record<number, Lesson> = {
  1: {
    n: 1,
    name: 'Clase 1: Variables y Notas',
    activity: 'Clase 1: Mis primeras notas',
    base: MINIMO,
    project: () => ({
      bpm: 100,
      cells: [newCell('melodia', 1, { title: 'Mis primeras notas', code: 'play(60, 1)\n' })],
    }),
    steps: [
      {
        title: '¡Ayuda!',
        text: '¡Ayuda! Mi nombre es Bot Lennon. Yo era un gran músico en tu mundo, pero me encerraron en este cuerpo metálico y ahora solo veo letras y números. Solamente quiero hacer música, ¡Ayudenme si pueden!',
      },
      {
        title: 'Una ayudita de mis amigos',
        text: 'Aún sin lentes, puedo ver un poco de tu mundo... ¡Oh! Veo a unos amigos míos que te pueden ayudar: Danny, Fabián, Javiera, Martina, Ramiro. Si tienes problemas, o les faltan ideas, seguro mis amigos les podrán ayudar, ¡no duden en preguntarles!',
      },
      {
        title: 'La celda de código',
        text: 'Acá es donde veo todas esas letras y números, si no me equivoco, son parte de un lenguaje llamado Python. Tu deberías poder escribir cosas ahí.\nPor ahora, alguien dejó esta linea, me pregunto para qué será.',
        unlock: { editor: true },
        focus: 'codigo',
      },
      {
        title: 'Imagina la música',
        text: 'Imaginemos que podemos ver la música. Acá cada bloque es una nota. Mientras más arriba, es un sonido más agudo; mientras más a la derecha, más tarde suena. ¡Hay también un pianito como referencia para las notas! Llamemos esto: "piano roll"',
        unlock: { roll: true },
        focus: 'piano-roll',
      },
      {
        title: 'Todos tienen algo que ocultar, excepto por...',
        text: 'Ya me caes bien. Te mostraré algo que tenía oculto... ¡Un piano! Lamentablemente yo no puedo tocarlo, pero tú seguro que si. Prueba tocarlo con el mouse o con el teclado del computador. Cada tecla tiene un número asociado a su nota, y con las flechas ↑ ↓ cambias de octava.',
        unlock: { instrument: true },
        focus: 'instrumento',
      },
      {
        title: 'Reproducir la celda',
        text: 'Ya quiero escuchar algo. Aprieta «Reproducir celda» y escucha cómo suena esa línea de código.',
        unlock: { cellPlay: true },
        focus: 'celda-barra',
      },
      {
        title: 'Actividad 1: los tonos',
        text: '¡Música! Al parecer, la línea play(60, 1) toca una nota. El primer número que aparece, el 60, debe ser el tono: qué tan grave o agudo es el sonido.\nCámbialo por otros números entre 48 y 84 y vuelve a reproducir para que notemos la diferencia.',
        focus: 'codigo',
        code: 'play(60, 1)\n',
        task: { goal: 'Cambia el 60 por otro tono', check: (c) => firstArgs(c).some(([n]) => /^\d+$/.test(n) && n !== '60') },
      },
      {
        title: 'Los tonos son números',
        text: 'Interesante... Si los tonos son números, ¡entonces se pueden sumar y restar! Cada número sube una tecla del piano: el 60 es un do, el 61 es la tecla de al lado, el 62 es un re...\nEn vez de escribir 64, puedes escribir 60 + 4, y suena igual. Fíjate en este ejemplo y reprodúcelo.',
        focus: 'codigo',
        code: '# Los tonos también se pueden sumar y restar\nplay(60, 1)\nplay(60 + 2, 1)\nplay(60 + 4, 1)\nplay(65 - 1, 1)\n',
      },
      {
        title: 'Actividad: sumas y restas',
        text: 'Ahora tú: escribe al menos 3 líneas play que usen una suma o una resta en el tono, por ejemplo play(60 + 7, 1) o play(72 - 5, 1). Escucha cómo suena cada una y compara con el instrumento virtual.',
        focus: 'codigo',
        code: '# Prueba sumas y restas en los tonos\nplay(60, 1)\n',
        task: { goal: 'Usa al menos 3 sumas o restas dentro de play', check: (c) => count(c, /play\(\s*\d+\s*[+-]\s*\d+\s*,/g) >= 3 },
      },
      {
        title: 'Actividad 2: la duración',
        text: 'Ya veo... El segundo número, el 1, es la duración: cuántos tiempos suena la nota.\nCámbialo por 2, por 0.5, o por lo que quieras. Observa cómo cambia el piano roll y dale a reproducir.',
        focus: 'codigo',
        code: 'play(60, 1)\n',
        task: { goal: 'Cambia la duración (el segundo número)', check: (c) => firstArgs(c).some(([, d]) => /^\d+(\.\d+)?$/.test(d) && d !== '1') },
      },
      {
        title: 'Una melodía',
        text: 'Entonces, si escribes varias líneas play, sonarán una después de otra, de arriba hacia abajo. O sea, ¡puedes armar una melodía!.\nEste ejemplo toca: do, re, mi, do.',
        focus: 'codigo',
        code: EJ_SECUENCIA,
      },
      {
        title: 'Actividad 3:  melodia y secuencia',
        text: 'Ahora tú: cambia los tonos, las duraciones, o el orden de las líneas. Hasta puedes agregar más notas. Reproduce y escucha cómo cambia la melodía.',
        focus: 'codigo',
        task: { goal: 'Modifica la melodía (al menos 3 notas)', check: (c) => notes(c) >= 3 && c.trim() !== EJ_SECUENCIA.trim() },
      },
      {
        title: 'Las variables',
        text: 'Escribir números sueltos es difícil de recordar. Por eso existen las variables: una variable es un nombre que le damos a un valor.\nEn música, a esos nombres les llamamos notas: do, re, mi…',
        focus: 'codigo',
        code: 'mi = 64\nplay(mi, 1)\n',
      },
      {
        title: 'Variables en secuencia',
        text: 'Ahora el ejemplo usa do = 60. Se lee «do vale 60». Desde ahí, escribir do es lo mismo que escribir 60. ¡Y es mucho más fácil de leer!',
        focus: 'codigo',
        code: EJ_VARIABLES,
      },
      {
        title: 'Actividad 4: tus variables',
        text: 'Crea al menos 3 variables con nombre de nota (por ejemplo sol = 67 y la = 69) y úsalas en una secuencia de play.\nPuedes usar el instrumento virtual para encontrar los números.',
        focus: 'codigo',
        code: '# Crea tus variables aquí\n\n\n# Y úsalas aquí\n',
        task: { goal: 'Crea 3 variables y úsalas en play', check: (c) => numVars(c) >= 3 && firstArgs(c).filter(([n]) => /^[A-Za-z_]\w*$/.test(n)).length >= 3 },
      },
      {
        title: 'Actividad 5: duraciones con nombre',
        text: 'También puedes ponerle nombre a las duraciones. Crea variables como corta = 0.5 y larga = 2, y úsalas como segundo valor de play. Cambiando una sola variable, cambia toda tu música.',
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
  2: CLASE2,
  3: CLASE3,
}
