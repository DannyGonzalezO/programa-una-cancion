import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { acordesDe, count, cuentaDef, lista, sinComentarios, type Lesson, type TaskCell } from '../kit'

// CLASE EN BORRADOR (se abre con el código «borrador»): los textos se van a refinar.
// Recorrido: sin argumentos (play) → con argumentos (play) → con argumentos y return → acordes desde cero → escalas desde cero → pedales.
// Cada tipo de acorde o escala es su propia función (acorde_mayor, acorde_menor…): el foco es pasar el patrón a código.

const ESTROFA = 'def estrofa():\n    play(60, 0.5)\n    play(64, 0.5)\n    play(67, 1)\n    play(64, 1)\n    play(62, 1)\n'
const REPETIDO = '# La estrofa...\nplay(60, 0.5)\nplay(64, 0.5)\nplay(67, 1)\nplay(64, 1)\nplay(62, 1)\n\n# ...y otra vez la misma estrofa\nplay(60, 0.5)\nplay(64, 0.5)\nplay(67, 1)\nplay(64, 1)\nplay(62, 1)\n'
const LLAMAR = `${ESTROFA}\n# Aquí la llamo dos veces:\nestrofa()\nestrofa()\n`
const ACT_SECCIONES = `${ESTROFA}\n# Escribe aquí tu función coro()\n\n\n# Ordena tu canción llamando a tus funciones:\nestrofa()\n`
const ARGUMENTO = '# "nota" cambia según lo que pongas entre los paréntesis\ndef adorno(nota):\n    play(nota, 0.5)\n    play(nota + 2, 0.5)\n    play(nota, 1)\n\nadorno(60)\nadorno(67)\n'
const ACT_FRASE = '# Escribe aquí tu función frase(nota)\n\n\n# Llámala con 3 notas distintas\n'
const HACER_O_RETORNAR = '# Esta función HACE algo: toca\ndef tocar_octava(nota):\n    play(nota, 1)\n    play(nota + 12, 1)\n\n# Esta función RETORNA algo: una lista\ndef octava(nota):\n    return [nota, nota + 12]\n\n# Lo que retorna se puede guardar y usar después\nnotas = octava(60)\nplay(notas, 2)\n'
const ACT_RETURN = '# Esta función arma una lista... ¡pero no la entrega!\ndef subida(nota):\n    notas = [nota, nota + 2, nota + 4, nota + 7]\n\n# Cuando funcione, guarda su resultado en una variable y tócalo\n'
const LAB = '# Acordes que parten en 60: anota sus 3 notas\ndo_mayor = [60, 0, 0]\ndo_menor = [60, 0, 0]\n\n# ¿Y si partimos en 65? Usa el mismo patrón\nfa_mayor = [65, 0, 0]\n'
const LAB_LISTO = '# Acordes que parten en 60\ndo_mayor = [60, 64, 67]\ndo_menor = [60, 63, 67]\n\n# El mismo patrón, partiendo en 65\nfa_mayor = [65, 69, 72]\n'
const F_MAYOR = 'def acorde_mayor(fundamental):\n    return [fundamental, fundamental + 4, fundamental + 7]\n'
const F_MENOR = 'def acorde_menor(fundamental):\n    return [fundamental, fundamental + 3, fundamental + 7]\n'
const F_ESC_MAYOR = 'def escala_mayor(fundamental):\n    return [fundamental, fundamental + 2, fundamental + 4, fundamental + 5, fundamental + 7, fundamental + 9, fundamental + 11]\n'
const MELODIA = 'melodia = [60, 65, 67, 60]\n'
const F_OCTAVA = '# Pedal: sube la melodía una octava\ndef octava(melodia):\n    nueva = []\n    for nota in melodia:\n        nueva.append(nota + 12)\n    return nueva\n'
const F_ARPEGIO = '# Pedal: cada nota se convierte en las 3 notas de su acorde mayor\ndef arpegio(melodia):\n    nueva = []\n    for nota in melodia:\n        nueva.append(nota)\n        nueva.append(nota + 4)\n        nueva.append(nota + 7)\n    return nueva\n'

/** Parte del código que el estudiante dejó; si ese paso quedó sin terminar, se usa una versión resuelta para que pueda seguir. */
const desde = (code: string | undefined, listo: string, debe: RegExp) => (code && debe.test(sinComentarios(code)) ? `${code.trimEnd()}\n` : listo)
// Pasos cuyo código se reutiliza después (la posición de cada título en `steps`, desde 0)
const PASO = { lab: 8, mayor: 9, menor: 10, escala: 11, arpegio: 14 }
const con = (f: string) => new RegExp(`def\\s+${f}\\s*\\([^)]*\\)\\s*:[^]*\\breturn\\b`)

const ACORDES_LAB: Record<string, number[]> = { do_mayor: [60, 64, 67], do_menor: [60, 63, 67], fa_mayor: [65, 69, 72] }
const labBien = (c: TaskCell) => Object.entries(ACORDES_LAB).filter(([n, v]) => JSON.stringify(lista(c, n)) === JSON.stringify(v)).map(([n]) => n)
const llamadas = (code: string) => count(sinComentarios(code), /^\w+\(\)\s*$/gm)
const usos = (code: string, f: string) => new Set([...sinComentarios(code).matchAll(new RegExp(`^(?!\\s*def).*?\\b${f}\\(\\s*([^()]+?)\\s*\\)`, 'gm'))].map((m) => m[1])).size
const dobles = (c: TaskCell) => c.events.filter((e) => e.pitches.length >= 3).length

const base = { ...MINIMO, editor: true, roll: true, instrument: true, cellPlay: true, loop: true, sound: true, lineCount: true, guiaNotas: true, tabs: ['melodia'] as Group[] }

export const CLASE5: Lesson = {
  n: 5,
  name: 'Clase 5: Funciones y Acordes',
  activity: 'Clase 5: Funciones y Acordes',
  base,
  ayudas: false,
  project: () => ({ bpm: 100, cells: [newCell('melodia', 1, { title: 'Mis funciones', code: REPETIDO })] }),
  steps: [
    // ---- 1. Sin argumentos, con play: las secciones de una canción ----
    {
      title: 'Magical Mystery Tour',
      robotGif: 'cabeza.gif',
      text: 'No he podido dejar de pensar en el módulo musical... ¿Cómo hacía los acordes? ¿Y las escalas? [[¡Hoy lo vamos a descubrir!]]\nPero primero, mira este código: es una estrofa, y después la misma estrofa otra vez. ¿Y si la quiero diez veces? Un `for` ayuda si van seguidas, [[¿pero qué pasa si quiero poner un coro entremedio?]]',
      focus: 'codigo',
    },
    {
      title: 'Las funciones',
      robotGif: 'cabeza.gif',
      text: '[[BZZzT- ouch!]] `nueva... información... computacional......`\n¡Funciones! Una **función** es [[un trozo de código con nombre]]. Se escribe con `def`, y todo lo que tiene sangría queda adentro.\nImagínala como una caja. Escribir la función [[es solo armar la caja]]: si reproduces la celda, no suena nada. ¡Hay que ejecutarla!\n[[Abajo apareció tu caja: presiona "Ejecutar".]]',
      code: `# Armo la caja "estrofa"\n${ESTROFA}`,
      herramienta: 'caja',
      probar: ['caja'],
      focus: 'herramienta',
    },
    {
      title: 'Llamar a una función',
      robotGif: 'mirando.gif',
      text: 'Para ejecutar la función desde el código, escribes su nombre con paréntesis: `estrofa()`. A eso se le dice **llamar** a la función.\nVa [[sin sangría]], porque está afuera de la caja. Aquí la llamo dos veces: [[reprodúcela y mira qué líneas se van marcando.]]',
      code: LLAMAR,
      herramienta: 'caja',
      probar: ['sonar'],
      focus: 'codigo',
    },
    {
      title: 'Actividad 1: Hello, Goodbye',
      robotGif: 'boombox.gif',
      text: 'Toda canción tiene partes. [[Escribe una función `coro()`]] con la música que tú quieras, distinta a la estrofa.\nDespués, [[arma una canción llamando a tus funciones al menos 4 veces]], en el orden que más te guste. Puedes empezar con: estrofa, coro, estrofa, coro.\nTambién puedes cambiar la estrofa. ¡La cambias una sola vez, y cambia en toda la canción!',
      code: ACT_SECCIONES,
      herramienta: 'caja',
      focus: 'codigo',
      task: {
        goal: 'Crea la función coro() y arma una canción con al menos 4 llamadas',
        check: (c, x) => x.cells[0].ok && cuentaDef(c) >= 2 && /def\s+coro\s*\(/.test(sinComentarios(c)) && /^coro\(\)/m.test(sinComentarios(c)) && /^estrofa\(\)/m.test(sinComentarios(c)) && llamadas(c) >= 4,
        hint: ({ cells: [c] }) => (!c.ok ? undefined : !/def\s+coro\s*\(/.test(sinComentarios(c.code)) ? 'Falta la función coro: empieza con «def coro():».' : `Llevas ${llamadas(c.code)} de 4 llamadas (sin sangría), y deben estar las dos partes.`),
      },
    },
    // ---- 2. Con argumentos, con play ----
    {
      title: 'Cajas que reciben algo',
      robotGif: 'caminando.gif',
      text: 'La caja `estrofa` siempre hace lo mismo. ¿Y si le pudiéramos entregar algo, para que lo use?\nLo que pones entre los paréntesis es un **argumento**. Entra a la caja, y adentro se guarda en la variable `nota`. Por eso `adorno(60)` parte en el 60, y `adorno(67)` parte en el 67.\n[[Cambia el valor que entra a la caja, y ejecútala.]] Prueba con varios números.',
      code: ARGUMENTO,
      herramienta: 'caja',
      probar: ['caja'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad 2: una frase que viaja',
      robotGif: 'boombox.gif',
      text: 'Ahora haz la tuya. [[Escribe una función `frase(nota)` que toque al menos 3 notas]], todas calculadas desde `nota`: por ejemplo `nota`, `nota + 3`, `nota - 2`...\nDespués, [[llámala con 3 notas distintas]]. Vas a escuchar la misma frase viajando por el piano.',
      code: ACT_FRASE,
      herramienta: 'caja',
      focus: 'codigo',
      task: {
        goal: 'Crea frase(nota) con 3 notas o más, y llámala con 3 notas distintas',
        check: (c, x) => x.cells[0].ok && /def\s+frase\s*\(\s*\w+\s*\)/.test(sinComentarios(c)) && usos(c, 'frase') >= 3 && x.cells[0].events.length >= 9 && viaja(x.cells[0], count(sinComentarios(c), /^(?!\s*def).*\bfrase\(/gm)),
        hint: ({ cells: [c] }) => (!c.ok ? undefined : !/def\s+frase\s*\(\s*\w+\s*\)/.test(sinComentarios(c.code)) ? 'Empieza con «def frase(nota):».' : usos(c.code, 'frase') < 3 ? `La has llamado con ${usos(c.code, 'frase')} de 3 notas distintas.` : 'Revisa que tenga 3 notas o más, y que todas se calculen desde nota, sin números fijos.'),
      },
    },
    // ---- 3. Con argumentos y return ----
    {
      title: 'Hacer o retornar',
      robotGif: 'mirando.gif',
      text: 'Hasta ahora, nuestras funciones [[hacen una acción]]: tocan. Pero también pueden [[entregar un valor]] para usarlo después. Eso se escribe con `return`, y se dice que la función **retorna**.\n`tocar_octava(60)` suena, y ahí termina todo. `octava(60)` no suena: retorna la lista `[60, 72]`. Como es un valor, [[la puedes guardar en una variable y tocarla cuando quieras]].\n[[Ejecuta las dos cajas y compara: ¿cuál suena sola?]]',
      code: HACER_O_RETORNAR,
      herramienta: 'caja',
      probar: ['caja'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad 3: Please, return',
      robotGif: 'cabeza.gif',
      text: 'Esta función arma una lista, pero se queda atrapada adentro. [[Agrega `return notas` al final de la función, con sangría.]]\nCuando la caja retorne la lista, úsala: [[guarda el resultado en una variable]], por ejemplo `mis_notas = subida(60)`, y [[recórrela con un `for` para tocarla nota por nota]].\n¿Qué pasa si después la llamas con otra nota?',
      code: ACT_RETURN,
      herramienta: 'caja',
      focus: 'herramienta',
      task: {
        goal: 'Haz que subida retorne su lista, guárdala en una variable y tócala',
        check: (c, x) => x.cells[0].ok && /^\s*\w+\s*=\s*subida\(/m.test(sinComentarios(c)) && x.cells[0].events.length >= 4,
        hint: ({ cells: [c] }) => (!c.ok && /\breturn\b/.test(sinComentarios(c.code)) ? undefined : !c.ok ? 'Si dice que algo es «None», es porque la función todavía no retorna nada.' : !/\breturn\b/.test(sinComentarios(c.code)) ? 'Falta el return al final de la función.' : !/^\s*\w+\s*=\s*subida\(/m.test(sinComentarios(c.code)) ? 'Ahora guarda el resultado: mis_notas = subida(60)' : 'Falta tocar la lista que guardaste, con un for.'),
        tests: [{ expr: 'subida(60)', expect: [60, 62, 64, 67] }, { expr: 'subida(65)', expect: [65, 67, 69, 72] }],
      },
    },
    // ---- 4. Acordes: descubrir el patrón y pasarlo a una función ----
    {
      title: 'Actividad 4: Lucy in the Sky with Chords',
      robotGif: 'mirando.gif',
      text: '¡Al laboratorio! Todo acorde parte de una nota, la **fundamental**, y las otras están a [[cierta distancia, contando teclas]].\n[[Escucha los misterios 1 y 2, y mueve las perillas hasta que tu acorde suene igual.]] El alegre es el mayor, y el triste es el menor. Anota sus notas en `do_mayor` y `do_menor`.\nDespués viene lo importante: [[completa `fa_mayor`, que parte en 65, usando el mismo patrón]]. ¿Qué cambia y qué se mantiene?\nEl misterio 3 es un desafío: se llama acorde disminuido.',
      cells: [{ group: 'melodia', title: 'Mis funciones', code: LAB }],
      replace: true,
      herramienta: 'laboratorio',
      focus: 'herramienta',
      task: {
        goal: 'Anota las notas de do_mayor, do_menor y fa_mayor',
        check: (_c, x) => labBien(x.cells[0]).length === 3,
        hint: (x) => (x.cells[0].ok ? `Acordes correctos: ${labBien(x.cells[0]).length} de 3.${labBien(x.cells[0]).includes('do_mayor') && !labBien(x.cells[0]).includes('fa_mayor') ? ' Para fa_mayor, suma al 65 las mismas distancias que le sumaste al 60.' : ''}` : undefined),
      },
    },
    {
      title: 'Actividad 5: tu función de acordes',
      robotGif: 'boombox.gif',
      text: 'Mira tus acordes mayores: la primera nota cambia, [[pero las distancias son siempre las mismas]]. ¡Eso es un patrón, y un patrón se puede convertir en función!\n[[Escribe desde cero la función `acorde_mayor(fundamental)`.]] Tiene que recibir una nota, y retornar una lista con las 3 notas del acorde.\nPista: lo que cambia es el argumento, y lo que se mantiene es lo que le sumas.',
      code: (snap) => `${desde(snap(PASO.lab), LAB_LISTO, /^(?=[^]*do_mayor\s*=\s*\[60,\s*64,\s*67\])(?=[^]*do_menor\s*=\s*\[60,\s*63,\s*67\])/)}\n# Escribe aquí tu función acorde_mayor(fundamental)\n`,
      herramienta: 'caja',
      focus: 'codigo',
      task: {
        goal: 'Escribe acorde_mayor(fundamental), que retorna las 3 notas del acorde',
        tests: [
          { expr: 'acorde_mayor(60)', expect: [60, 64, 67], hint: 'acorde_mayor(60) debería retornar [60, 64, 67], igual que do_mayor.' },
          { expr: 'acorde_mayor(65)', expect: [65, 69, 72], hint: 'Con 60 funciona, pero con 65 debería retornar [65, 69, 72]. Usa el argumento en las 3 notas, no números fijos.' },
        ],
      },
    },
    {
      title: 'Actividad 6: ahora el menor, y a tocar',
      robotGif: 'caminando.gif',
      text: 'El acorde menor tiene otro patrón. Compara `do_mayor` con `do_menor`: [[¿cuál de las notas es distinta?]]\n[[1. Escribe la función `acorde_menor(fundamental)`.]]\n[[2. Toca una progresión de al menos 4 acordes]] usando tus dos funciones. Como retornan una lista, se las puedes entregar directo a `play`: `play(acorde_mayor(60), 4)`.\nSi no sabes por dónde partir, prueba con 60 mayor, 57 menor, 65 mayor y 67 mayor.',
      code: (snap) => `${desde(snap(PASO.mayor), `${LAB_LISTO}\n${F_MAYOR}`, con('acorde_mayor'))}\n# Escribe aquí tu función acorde_menor(fundamental)\n\n\n# Tu progresión de acordes:\n`,
      herramienta: 'caja',
      focus: 'codigo',
      task: {
        goal: 'Escribe acorde_menor(fundamental) y toca 4 acordes usando tus dos funciones',
        check: (c, x) => x.cells[0].ok && dobles(x.cells[0]) >= 4 && acordesDe(x.cells[0]).length >= 3 && usos(c, 'acorde_mayor') >= 1 && usos(c, 'acorde_menor') >= 1,
        hint: ({ cells: [c] }) => (c.ok ? (/def\s+acorde_menor/.test(sinComentarios(c.code)) ? `Acordes: ${dobles(c)} de 4 · distintos: ${acordesDe(c).length} de 3. Usa las dos funciones.` : 'Falta la función acorde_menor.') : undefined),
        tests: [
          { expr: 'acorde_menor(60)', expect: [60, 63, 67], hint: 'acorde_menor(60) debería retornar [60, 63, 67], igual que do_menor.' },
          { expr: 'acorde_menor(57)', expect: [57, 60, 64], hint: 'Con 60 funciona, pero con 57 debería retornar [57, 60, 64]. Usa el argumento en las 3 notas.' },
        ],
      },
    },
    // ---- 5. Escalas ----
    {
      title: 'Actividad 7: tu función de escalas',
      robotGif: 'mirando.gif',
      text: '¡Con las escalas pasa lo mismo! En el código están las notas de Do mayor, que parte en 60, y de Sol mayor, que parte en 67.\n[[¿Cuánto hay que sumarle a la primera nota para llegar a cada una de las otras?]] Cuenta en las dos escalas: las distancias son iguales.\n[[Escribe desde cero la función `escala_mayor(fundamental)`]], que retorna las 7 notas. Cuando la ejecutes, verás los saltos T y ½T de la clase pasada sobre el piano.',
      code: (snap) => `# ----- Mis funciones de acordes -----\n${soloDefs(snap(PASO.menor), ['acorde_mayor', 'acorde_menor'], [F_MAYOR, F_MENOR])}\n# ----- Escalas -----\nnotas_do_mayor = [60, 62, 64, 65, 67, 69, 71]\nnotas_sol_mayor = [67, 69, 71, 72, 74, 76, 78]\n\n# Escribe aquí tu función escala_mayor(fundamental)\n`,
      herramienta: 'caja',
      focus: 'codigo',
      task: {
        goal: 'Escribe escala_mayor(fundamental), que retorna las 7 notas de la escala',
        tests: [
          { expr: 'escala_mayor(60)', expect: [60, 62, 64, 65, 67, 69, 71], hint: 'escala_mayor(60) debería retornar [60, 62, 64, 65, 67, 69, 71].' },
          { expr: 'escala_mayor(67)', expect: [67, 69, 71, 72, 74, 76, 78], hint: 'Con 60 funciona, pero con 67 debería retornar la escala de Sol mayor. Usa el argumento en las 7 notas.' },
        ],
      },
    },
    {
      title: 'Actividad 8: la escala menor, hecha canción',
      robotGif: 'boombox.gif',
      text: 'Última escala. Aquí tienes La menor, que parte en 57: [[busca su patrón y escribe la función `escala_menor(fundamental)`]].\nLuego, úsala: [[guarda una escala en una variable, y haz una melodía de al menos 8 notas con sus índices]], como en la clase pasada: `mi_escala[0]`, `mi_escala[2]`...\nAl final, cambia solo la fundamental. ¡La melodía entera se muda de tonalidad!',
      code: (snap) => `# ----- Mis funciones -----\n${soloDefs(snap(PASO.escala), ['acorde_mayor', 'acorde_menor', 'escala_mayor'], [F_MAYOR, F_MENOR, F_ESC_MAYOR])}\n# ----- Escala menor -----\nnotas_la_menor = [57, 59, 60, 62, 64, 65, 67]\n\n# Escribe aquí tu función escala_menor(fundamental)\n\n\n# Guarda una escala y haz tu melodía:\n`,
      herramienta: 'caja',
      focus: 'codigo',
      task: {
        goal: 'Escribe escala_menor(fundamental) y haz una melodía de 8 notas con una de tus escalas',
        check: (c, x) => x.cells[0].ok && /^\s*\w+\s*=\s*escala_(mayor|menor)\(/m.test(sinComentarios(c)) && x.cells[0].events.length >= 8 && /\w+\[[^\]]+\]|for\s/.test(sinComentarios(c)),
        hint: ({ cells: [c] }) => (!c.ok ? undefined : !/def\s+escala_menor/.test(sinComentarios(c.code)) ? 'Falta la función escala_menor.' : !/^\s*\w+\s*=\s*escala_(mayor|menor)\(/m.test(sinComentarios(c.code)) ? 'Guarda una escala en una variable: mi_escala = escala_menor(57)' : `Tu melodía tiene ${c.events.length} de 8 notas.`),
        tests: [
          { expr: 'escala_menor(57)', expect: [57, 59, 60, 62, 64, 65, 67], hint: 'escala_menor(57) debería retornar [57, 59, 60, 62, 64, 65, 67].' },
          { expr: 'escala_menor(60)', expect: [60, 62, 63, 65, 67, 68, 70], hint: 'Con 57 funciona, pero no con otras fundamentales. Usa el argumento en las 7 notas.' },
        ],
      },
    },
    // ---- 6. Pedales ----
    {
      title: 'Pedales de efectos',
      robotGif: 'boombox.gif',
      text: 'Los guitarristas pisan pedales para transformar su sonido: entra una cosa, y sale otra. ¡Eso también es una función!\nEsta [[recibe una melodía completa y retorna otra]], con cada nota una octava más arriba. Por dentro hay cosas que ya conoces: una lista vacía, un `for` y `append`.\n[[Presiona "Tocar", luego enciende el pedal y toca otra vez.]]',
      code: `${MELODIA}\n${F_OCTAVA}`,
      herramienta: 'pedales',
      probar: ['pedales'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad 9: el pedal de arpegio',
      robotGif: 'mirando.gif',
      text: 'Un **arpegio** es un acorde con sus notas [[tocadas una después de la otra]].\n[[Escribe el pedal `arpegio(melodia)`]]: cada nota de la melodía se convierte en las 3 notas de su acorde mayor. Si entra `[60, 65]`, tiene que salir `[60, 64, 67, 65, 69, 72]`.\nGuíate por el pedal `octava`. ¿Cuántas veces habrá que usar `append` en cada vuelta?\nCuando funcione, [[enciende los dos pedales]] y mira cómo se escribe: una función dentro de la otra.',
      code: `${MELODIA}\n${F_OCTAVA}\n# Escribe aquí tu pedal arpegio(melodia)\n`,
      herramienta: 'pedales',
      focus: 'codigo',
      task: {
        goal: 'Escribe el pedal arpegio(melodia)',
        tests: [
          { expr: 'arpegio([60, 65])', expect: [60, 64, 67, 65, 69, 72], hint: 'arpegio([60, 65]) debería retornar [60, 64, 67, 65, 69, 72]: para cada nota, ella misma, +4 y +7.' },
          { expr: 'arpegio([57])', expect: [57, 61, 64] },
        ],
      },
    },
    {
      title: 'Taller de pedales (opcional)',
      robotGif: 'caminando.gif',
      text: 'Este taller queda abierto para que sigas inventando. [[Toda función que reciba una melodía y retorne otra aparece sola en la pedalera.]] Algunas ideas:\n[[Eco:]] cada nota suena dos veces seguidas.\n[[Transposición:]] sube o baja toda la melodía las teclas que tú quieras.\n[[Reversa:]] `return melodia[::-1]` entrega la lista al revés.\n[[Adorno:]] después de cada nota, agrega la de 2 teclas más arriba.\nTambién puedes cambiar la melodía por una tuya, o guardar en ella una de tus escalas.',
      code: (snap) => desde(snap(PASO.arpegio), `${MELODIA}\n${F_OCTAVA}\n${F_ARPEGIO}`, con('arpegio')),
      herramienta: 'pedales',
      focus: 'codigo',
      task: {
        goal: 'Opcional: crea un tercer pedal',
        check: (_c, x) => x.cells[0].ok && x.pedales >= 3,
        hint: (x) => (x.cells[0].ok ? `Pedales que funcionan y cambian la melodía: ${x.pedales}. Si prefieres seguir, presióname y elige "Ya terminé".` : undefined),
      },
    },
    {
      title: 'All You Need Is def',
      robotGif: 'boombox.gif',
      text: '¡Misterio resuelto! Ahora sabes crear funciones que [[hacen]] algo y funciones que [[retornan]] algo. Con ellas armaste acordes, escalas y efectos, [[reconociendo patrones]].\nMira todo lo que juntamos: con Bingo aprendimos a hacer **ritmo**, con las listas y escalas hicimos **melodías**, y con los acordes tenemos **armonía**.\n[[¡Ya tenemos todas las herramientas para intentar hacer una canción completa!]] ¿Te animas? Nos vemos en la próxima clase.',
      imagen: 'bingo.gif',
    },
  ],
}

/** ¿La frase se mueve con su argumento? Cada llamada repite la misma forma, desde otra nota. */
function viaja(c: TaskCell, n: number) {
  const por = c.events.length / n
  if (!Number.isInteger(por)) return new Set(c.events.map((e) => e.pitches.join())).size >= 5 // llamadas mezcladas con otras cosas
  const formas = Array.from({ length: n }, (_, k) => c.events.slice(k * por, (k + 1) * por).map((e) => e.pitches[0] - c.events[k * por].pitches[0]).join())
  const inicios = new Set(Array.from({ length: n }, (_, k) => c.events[k * por].pitches[0]))
  return inicios.size >= 3 && new Set(formas).size === 1
}
/** Solo las funciones pedidas del código del estudiante (sin lo que toca); la que falte se pone resuelta. */
function soloDefs(code: string | undefined, nombres: string[], listas: string[]) {
  return nombres.map((n, i) => {
    const m = code?.match(new RegExp(`^def\\s+${n}\\s*\\([^]*?(?=^\\S|(?![^]))`, 'm'))?.[0]
    return m && /\breturn\b/.test(sinComentarios(m)) ? `${m.trimEnd()}\n` : listas[i]
  }).join('\n')
}
