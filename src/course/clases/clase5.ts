import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { acordesDe, casi, count, cuentaDef, lista, sinComentarios, type Lesson, type TaskCtx } from '../kit'

// CLASE EN BORRADOR (se abre con el código «borrador»): los textos se van a refinar.
// Recorrido: funciones como máquinas → laboratorio de acordes → acorde() → escala() → pedales → módulo propio → canción.
// El «tipo» de un acorde o una escala es una lista (la receta): así no hace falta enseñar if.

const ESTROFA = 'def estrofa():\n    play(60, 0.5)\n    play(64, 0.5)\n    play(67, 1)\n    play(64, 1)\n    play(62, 1)\n'
const REPETIDO = '# La estrofa...\nplay(60, 0.5)\nplay(64, 0.5)\nplay(67, 1)\nplay(64, 1)\nplay(62, 1)\n\n# ...y otra vez la misma estrofa\nplay(60, 0.5)\nplay(64, 0.5)\nplay(67, 1)\nplay(64, 1)\nplay(62, 1)\n'
const LLAMAR = `${ESTROFA}\n# Aquí la llamo dos veces:\nestrofa()\nestrofa()\n`
const ACT_SECCIONES = `${ESTROFA}\n# Escribe aquí tu función coro()\n\n\n# Ordena tu canción llamando a tus funciones:\nestrofa()\n`
const PARAMETRO = '# "nota" es un parámetro: su valor cambia en cada llamada\ndef adorno(nota):\n    play(nota, 0.5)\n    play(nota + 2, 0.5)\n    play(nota, 1)\n\nadorno(60)\nadorno(67)\n'
const LAB = '# Anota aquí las distancias que descubras.\n# El 0 es la fundamental: la primera nota del acorde.\nacorde_mayor = [0, 0, 0]\nacorde_menor = [0, 0, 0]\nacorde_dis = [0, 0, 0]\n'
const RETURN = '# Esta máquina arma una nota junto a su octava...\n# ¡pero no la entrega!\ndef con_octava(nota):\n    notas = [nota, nota + 12]\n'
const RECETAS = '# Distancias desde la fundamental\nacorde_mayor = [0, 4, 7]\nacorde_menor = [0, 3, 7]\nacorde_dis = [0, 3, 6]\n'
const F_ACORDE = 'def acorde(fundamental, tipo):\n    notas = []\n    for distancia in tipo:\n        notas.append(HUECO)\n    return notas\n'
const SALTOS = '# Saltos entre una nota y la siguiente\nescala_mayor = [2, 2, 1, 2, 2, 2]\nescala_menor = [2, 1, 2, 2, 1, 2]\n'
const F_ESCALA = 'def escala(fundamental, tipo):\n    nota = fundamental\n    notas = [nota]\n    for salto in tipo:\n        nota = nota + HUECO\n        notas.append(nota)\n    return notas\n'
const F_ESCALA_SIN_FOR = 'def escala(fundamental, tipo):\n    nota = fundamental\n    notas = [nota]\n    ___  # Borra esta línea y escribe aquí el for completo\n    return notas\n'
const MELODIA = 'melodia = [60, 62, 64, 67, 64, 62]\n'
const F_OCTAVA = '# Pedal: sube la melodía una octava\ndef octava(melodia):\n    nueva = []\n    for nota in melodia:\n        nueva.append(nota + 12)\n    return nueva\n'
const F_ECO = '# Pedal: cada nota suena dos veces seguidas\ndef eco(melodia):\n    nueva = []\n    for nota in melodia:\n        ___  # Borra esto: aquí van las líneas que faltan\n    return nueva\n'
const F_ECO_LISTO = F_ECO.replace('        ___  # Borra esto: aquí van las líneas que faltan\n', '        nueva.append(nota)\n        nueva.append(nota)\n')
const LIB_ACORDE = `${RECETAS}\n${F_ACORDE.replace('HUECO', 'fundamental + distancia')}`
const LIB_ESCALA = `${LIB_ACORDE}\n${SALTOS}\n${F_ESCALA.replace('HUECO', 'salto')}`
const LIB_PEDALES = `${MELODIA}\n${F_OCTAVA}\n${F_ECO_LISTO}`
const MI_MELODIA = '# Mi melodía: 16 tiempos con mi_escala[...]\n'
const MIS_ACORDES = '# Mis acordes: 16 tiempos con mi_acorde("I")...\n'

/** Parte del código que el estudiante dejó; si ese paso quedó sin terminar, se usa una versión resuelta para que pueda seguir. */
const desde = (code: string | undefined, listo: string, debe: RegExp) => (code && debe.test(sinComentarios(code)) && !/\b___\b|\[0, 0, 0\]/.test(sinComentarios(code)) ? `${code.trimEnd()}\n` : listo)
// Pasos cuyo código se reutiliza después (la prueba de la clase revisa que calcen con sus títulos)
export const PASO = { lab: 5, acorde: 7, escala: 10, propia: 11, pedal: 14 }

const RECETA_OK = { acorde_mayor: [0, 4, 7], acorde_menor: [0, 3, 7], acorde_dis: [0, 3, 6] }
const buena = (x: TaskCtx, k: keyof typeof RECETA_OK) => JSON.stringify(lista(x.cells[0], k)) === JSON.stringify(RECETA_OK[k])
const mias = (x: TaskCtx) => ({ mel: x.cells.find((c) => c.title === 'Mi melodía'), aco: x.cells.find((c) => c.title === 'Mis acordes') })
const llamadas = (code: string) => count(sinComentarios(code), /^\w+\(\)\s*$/gm)

const base = { ...MINIMO, editor: true, roll: true, instrument: true, cellPlay: true, loop: true, sound: true, lineCount: true, guiaNotas: true, tabs: ['melodia'] as Group[] }

export const CLASE5: Lesson = {
  n: 5,
  name: 'Clase 5: Funciones y Acordes',
  activity: 'Clase 5: Funciones y Acordes',
  base,
  ayudas: false,
  project: () => ({ bpm: 100, modulo: { tonica: 0, tipo: 'mayor' }, cells: [newCell('melodia', 1, { title: 'Mis funciones', code: REPETIDO })] }),
  steps: [
    // ---- 1. Una frase con nombre ----
    {
      title: 'Magical Mystery Tour',
      robotGif: 'cabeza.gif',
      text: 'No he podido dejar de pensar en el módulo musical... ¿Cómo hacía los acordes? ¿Y las escalas? [[¡Hoy vamos a construir el nuestro!]]\nPero primero, mira este código: es una estrofa, y después la misma estrofa otra vez. ¿Y si la quiero diez veces? Un `for` ayuda si van seguidas, [[¿pero qué pasa si quiero poner un coro entremedio?]]',
      focus: 'codigo',
    },
    {
      title: 'Las funciones son máquinas',
      robotGif: 'cabeza.gif',
      text: '[[BZZzT- ouch!]] `nueva... información... computacional......`\n¡Funciones! Una **función** es [[un trozo de código con nombre]]. Se escribe con `def`, y todo lo que tiene sangría queda adentro.\nPero ojo: escribir la función [[es solo construir la máquina]]. Si reproduces la celda, no suena nada. ¡Hay que usarla!\n[[Abajo apareció tu máquina: presiona "Usar máquina".]]',
      code: `# Construyo la máquina "estrofa"\n${ESTROFA}`,
      herramienta: 'maquina',
      probar: ['maquina'],
      focus: 'herramienta',
    },
    {
      title: 'Llamar a una función',
      robotGif: 'mirando.gif',
      text: 'Para usar la máquina desde el código, escribes su nombre con paréntesis: `estrofa()`. A eso se le dice **llamar** a la función.\nVa [[sin sangría]], porque está afuera de la máquina. Aquí la llamo dos veces: [[reprodúcela y mira qué líneas se van marcando.]]',
      code: LLAMAR,
      herramienta: 'maquina',
      probar: ['sonar'],
      focus: 'codigo',
    },
    {
      title: 'Actividad 1: Hello, Goodbye',
      robotGif: 'boombox.gif',
      text: 'Toda canción tiene partes. [[Escribe una función `coro()`]] con la música que tú quieras, distinta a la estrofa.\nDespués, [[arma una canción llamando a tus funciones al menos 4 veces]], en el orden que más te guste. Puedes empezar con: estrofa, coro, estrofa, coro.\nTambién puedes cambiar la estrofa. ¡La cambias una sola vez, y cambia en toda la canción!',
      code: ACT_SECCIONES,
      herramienta: 'maquina',
      focus: 'codigo',
      task: {
        goal: 'Crea la función coro() y arma una canción con al menos 4 llamadas',
        check: (c, x) => x.cells[0].ok && cuentaDef(c) >= 2 && /def\s+coro\s*\(/.test(sinComentarios(c)) && /^coro\(\)/m.test(sinComentarios(c)) && /^estrofa\(\)/m.test(sinComentarios(c)) && llamadas(c) >= 4,
        hint: ({ cells: [c] }) => (!c.ok ? undefined : !/def\s+coro\s*\(/.test(sinComentarios(c.code)) ? 'Falta la función coro: empieza con «def coro():».' : `Llevas ${llamadas(c.code)} de 4 llamadas (sin sangría), y deben estar las dos partes.`),
      },
    },
    {
      title: 'Máquinas con perillas',
      robotGif: 'caminando.gif',
      text: 'Una máquina que siempre hace lo mismo es un poco aburrida. ¡Pongámosle una perilla!\nLo que va entre los paréntesis es un **parámetro**: [[una variable que recibe su valor cuando llamas a la función]]. `adorno(60)` parte en el 60, y `adorno(67)` parte en el 67.\n[[Mueve la perilla `nota` y escucha.]] Es la misma receta, con distinto ingrediente.',
      code: PARAMETRO,
      herramienta: 'maquina',
      probar: ['maquina'],
      focus: 'herramienta',
    },
    // ---- 2. Laboratorio de acordes ----
    {
      title: 'Actividad 2: Lucy in the Sky with Chords',
      robotGif: 'mirando.gif',
      text: '¡Al laboratorio! Para construir una máquina de acordes, primero hay que descubrir cómo son por dentro.\nUn acorde parte de una nota llamada **fundamental**, y las otras dos están a [[cierta distancia, contando teclas]].\n[[Escucha cada misterio y mueve las perillas hasta que tu acorde suene igual.]] Cuando encuentres uno, [[anota sus distancias en la lista que corresponde]]: el alegre es el mayor, el triste es el menor y el tenso es el disminuido.',
      cells: [{ group: 'melodia', title: 'Mis funciones', code: LAB }],
      replace: true,
      herramienta: 'laboratorio',
      focus: 'herramienta',
      task: {
        goal: 'Descubre las distancias de los 3 tipos de acorde y anótalas en tus listas',
        check: (_c, x) => buena(x, 'acorde_mayor') && buena(x, 'acorde_menor') && buena(x, 'acorde_dis'),
        hint: (x) => `Listas correctas: ${(Object.keys(RECETA_OK) as (keyof typeof RECETA_OK)[]).filter((k) => buena(x, k)).length} de 3. Por ejemplo: acorde_mayor = [0, primera distancia, segunda distancia]`,
      },
    },
    // ---- 3. Máquina de acordes ----
    {
      title: 'Actividad 3: Please, return',
      robotGif: 'cabeza.gif',
      text: 'Prueba esta máquina. Arma una lista con una nota y su octava, pero... [[¡no sale nada!]] La lista se queda atrapada adentro.\nPara que la entregue hay que decírselo: `return notas`. **return** es [[lo que la máquina devuelve]] cuando la llamas. Así se puede guardar en una variable, o darle el resultado a `play`.\n[[Agrega la línea `return notas` al final de la función, con sangría]], y vuelve a usarla.',
      code: RETURN,
      herramienta: 'maquina',
      focus: 'herramienta',
      task: {
        goal: 'Haz que con_octava entregue su lista',
        tests: [{ expr: 'con_octava(60)', expect: [60, 72] }, { expr: 'con_octava(65)', expect: [65, 77] }],
      },
    },
    {
      title: 'Actividad 4: la máquina de acordes',
      robotGif: 'boombox.gif',
      text: '¡Ahora sí! Esta máquina tiene dos perillas: la **fundamental**, y el **tipo**, que es [[una de las listas de distancias que descubriste]].\nEl `for` recorre las distancias. En cada vuelta hay que agregar una nota del acorde. [[Reemplaza el `___` para que sume la fundamental y la distancia.]]\nCuando funcione, mueve las perillas: ¡con una sola función tienes todos los acordes mayores, menores y disminuidos que existen!',
      code: (snap) => `${desde(snap(PASO.lab), RECETAS, /^(?=[^]*acorde_mayor\s*=\s*\[0,\s*4,\s*7\])(?=[^]*acorde_menor\s*=\s*\[0,\s*3,\s*7\])(?=[^]*acorde_dis\s*=\s*\[0,\s*3,\s*6\])/)}\n${F_ACORDE.replace('HUECO', '___')}`,
      herramienta: 'maquina',
      focus: 'codigo',
      task: {
        goal: 'Completa la función acorde(fundamental, tipo)',
        tests: [
          { expr: 'acorde(60, [0, 4, 7])', expect: [60, 64, 67], hint: 'acorde(60, acorde_mayor) debería entregar [60, 64, 67]. Pista: fundamental + distancia.' },
          { expr: 'acorde(57, [0, 3, 7])', expect: [57, 60, 64], hint: 'Con otra fundamental no funciona: usa la variable fundamental, no un número fijo.' },
        ],
      },
    },
    {
      title: 'Actividad 5: ponla a trabajar',
      robotGif: 'caminando.gif',
      text: 'Como tu máquina entrega una lista, puedes dársela directo a `play`:\n`play(acorde(60, acorde_mayor), 4)`\n[[Debajo de tu función, escribe una progresión de al menos 4 acordes, usando 2 tipos distintos.]] No olvides que van sin sangría.\nPuedes probar fundamentales con la perilla, y copiar las que te gusten.',
      herramienta: 'maquina',
      focus: 'codigo',
      task: {
        goal: 'Toca 4 acordes o más, de al menos 2 tipos distintos',
        check: (c, x) => { const k = x.cells[0]; return k.ok && k.events.filter((e) => e.pitches.length >= 3).length >= 4 && tipos(k) >= 2 && acordesDe(k).length >= 3 && /play\(\s*acorde\(|=\s*acorde\(/.test(sinComentarios(c)) },
        hint: ({ cells: [k] }) => (k.ok ? `Acordes: ${k.events.filter((e) => e.pitches.length >= 3).length} de 4 · tipos distintos: ${tipos(k)} de 2.` : undefined),
      },
    },
    // ---- 4. Máquina de escalas ----
    {
      title: 'Actividad 6: la máquina de escalas',
      robotGif: 'mirando.gif',
      text: '¿Recuerdas las recetas de la clase pasada? T, T, ½T, T, T, T. Ahora son listas: [[2 es un tono y 1 es un semitono]].\nOjo con la diferencia: en los acordes medimos [[desde la fundamental]], pero en las escalas cada salto es [[desde la nota anterior]]. Por eso la variable `nota` va avanzando en cada vuelta.\n[[Reemplaza el `___` para que la nota avance.]] Luego prueba la máquina y mira el piano.',
      code: (snap) => `${desde(snap(PASO.acorde), LIB_ACORDE, /def\s+acorde/)}\n${SALTOS}\n${F_ESCALA.replace('HUECO', '___')}`,
      herramienta: 'maquina',
      focus: 'codigo',
      task: {
        goal: 'Completa la función escala(fundamental, tipo)',
        tests: PRUEBA_ESCALA(),
      },
    },
    {
      title: 'Actividad 7: Yesterday... ¿te acuerdas?',
      robotGif: 'cabeza.gif',
      text: '¡Oh, no! Se me borró un pedazo de la memoria... [[Desapareció el `for` completo de tu máquina de escalas.]]\nTú ya sabes lo que hacía, en 3 líneas:\n[[1. Recorrer los saltos]] de la lista `tipo`.\n[[2. Avanzar la nota]], sumándole el salto.\n[[3. Agregar la nota]] a la lista con `append`.\nIntenta escribirlo sin mirar. Si te trabas, vuelve con ◀ y compara.',
      code: (snap) => `${desde(snap(PASO.acorde), LIB_ACORDE, /def\s+acorde/)}\n${SALTOS}\n${F_ESCALA_SIN_FOR}`,
      herramienta: 'maquina',
      focus: 'codigo',
      task: {
        goal: 'Vuelve a escribir el for de escala(fundamental, tipo)',
        tests: PRUEBA_ESCALA(),
      },
    },
    {
      title: 'Actividad 8: una escala que nadie ha escuchado',
      robotGif: 'boombox.gif',
      text: 'Tu máquina no solo sirve para las escalas mayores y menores. [[¡Si cambias la receta, inventas una escala!]]\n[[Completa la lista `escala_mia` con al menos 4 saltos]], usando los números que quieras: 1, 2, 3... Escúchala y ajústala hasta que tenga un carácter propio. ¿Suena a desierto, a nave espacial, a juego antiguo?\nPonle un nombre en un comentario.',
      code: (snap) => `${desde(snap(PASO.escala), LIB_ESCALA, /def\s+escala/)}\n# Mi propia escala:\nescala_mia = [1, 1]\n\nfor nota in escala(60, escala_mia):\n    play(nota, 0.5)\n`,
      herramienta: 'maquina',
      focus: 'codigo',
      task: {
        goal: 'Inventa una escala con 4 saltos o más, distinta a la mayor y la menor',
        check: (_c, x) => { const m = lista(x.cells[0], 'escala_mia'); return x.cells[0].ok && !!m && m.length >= 4 && m.every((n) => typeof n === 'number' && n >= 1) && !['2,2,1,2,2,2', '2,1,2,2,1,2', '2,2,1,2,2,2,1', '2,1,2,2,1,2,2'].includes(m.join()) && x.cells[0].events.length > m.length },
        hint: (x) => { const m = lista(x.cells[0], 'escala_mia'); return x.cells[0].ok ? `Tu receta tiene ${m?.length ?? 0} saltos. Necesita 4 o más (todos de 1 o más), debe ser distinta a la mayor y la menor, y tiene que sonar al final.` : undefined },
      },
    },
    // ---- 5. Pedales de efectos ----
    {
      title: 'Pedales de efectos',
      robotGif: 'boombox.gif',
      text: 'Los guitarristas pisan pedales para transformar su sonido: entra una cosa, y sale otra. ¡Eso también es una función!\nEsta máquina [[recibe una melodía completa y entrega otra]], con cada nota una octava más arriba. `melodia` es una lista, y `octava(melodia)` es la lista nueva.\n[[Presiona "Tocar", luego enciende el pedal y toca otra vez.]]',
      code: `${MELODIA}\n${F_OCTAVA}`,
      herramienta: 'pedales',
      probar: ['pedales'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad 9: el pedal de eco',
      robotGif: 'mirando.gif',
      text: 'Construyamos otro pedal: el **eco**. [[Cada nota de la melodía tiene que aparecer dos veces seguidas.]]\nSi entra `[60, 62]`, tiene que salir `[60, 60, 62, 62]`. ¿Cuántas veces habrá que usar `append` en cada vuelta?\nCuando funcione, [[enciende los dos pedales a la vez]] y mira cómo se escribe: `eco(octava(melodia))`. ¡El resultado de una máquina entra en la otra!',
      code: `${MELODIA}\n${F_OCTAVA}\n${F_ECO}`,
      herramienta: 'pedales',
      focus: 'codigo',
      task: {
        goal: 'Completa el pedal eco',
        tests: [
          { expr: 'eco([60, 62])', expect: [60, 60, 62, 62], hint: 'eco([60, 62]) debería entregar [60, 60, 62, 62].' },
          { expr: 'eco([67])', expect: [67, 67] },
        ],
      },
    },
    {
      title: 'Actividad 10: tu propio pedal',
      robotGif: 'caminando.gif',
      text: 'Ahora inventa el tuyo. [[Escribe una función que reciba una melodía y entregue otra]], y aparecerá sola en la pedalera. Algunas ideas:\n[[Submarino:]] baja cada nota una octava.\n[[Tartamudo:]] repite cada nota 3 veces.\n[[Adorno:]] después de cada nota, agrega la de 2 teclas más arriba.\n[[Reversa:]] `return melodia[::-1]` entrega la lista al revés.\nTambién puedes cambiar la melodía por una tuya.',
      herramienta: 'pedales',
      focus: 'codigo',
      task: {
        goal: 'Crea un tercer pedal que transforme la melodía',
        check: (c, x) => x.cells[0].ok && x.pedales >= 3 && !/\b___\b/.test(sinComentarios(c)),
        hint: (x) => (x.cells[0].ok ? `Pedales que funcionan y cambian la melodía: ${x.pedales} de 3.` : undefined),
      },
    },
    // ---- 6. Su propio módulo y la canción ----
    {
      title: 'Nuestro propio módulo',
      robotGif: 'cabeza.gif',
      text: '¡Mira! Junté todas tus máquinas en una sola celda, **Mis funciones**, y las conecté a un módulo musical. [[¡Este lo construiste tú!]]\nLas notas las entrega tu función `escala`, y los acordes tu función `acorde`. El módulo solo elige qué pedirles.\nHaz clic y escucha. [[Si algo suena raro o está apagado, la respuesta está en tu código]]: arréglalo y el módulo se arregla solo.',
      code: (snap) => `${desde(snap(PASO.propia) ?? snap(PASO.escala), LIB_ESCALA, /def\s+escala/)}\n# ----- Pedales -----\n${desde(snap(PASO.pedal), LIB_PEDALES, /def\s+eco/)}`,
      cellPatch: [{ biblioteca: true }],
      extras: ['propio'],
      herramienta: 'propio',
      probar: ['acordes'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad final: Here Comes Your Song',
      robotGif: 'boombox.gif',
      text: 'Es hora de componer con tus propias herramientas. Tienes dos celdas nuevas, una de **Melodía** y otra de **Armonía**, y las dos pueden usar todo lo que está en **Mis funciones** (plegada abajo de tu melodía).\n[[Haz una melodía de 16 tiempos con `mi_escala[0]`, `mi_escala[1]`...]] y [[una progresión de 16 tiempos con `mi_acorde("I")`...]] Puedes escribirlas o hacer clic en tu módulo.\n**Desafío:** pasa tu melodía por un pedal, y al final cambia la tonalidad para elegir tu versión favorita.',
      unlock: { tabs: ['melodia', 'armonia'] },
      cells: [{ group: 'melodia', title: 'Mi melodía', code: MI_MELODIA }, { group: 'armonia', title: 'Mis acordes', code: MIS_ACORDES }],
      herramienta: 'propio',
      focus: 'herramienta',
      task: {
        goal: 'Melodía y acordes de 16 tiempos, hechos con tus propias funciones',
        check: (_c, x) => { const { mel, aco } = mias(x); return !!mel && !!aco && mel.ok && aco.ok && casi(mel.beats, 16) && casi(aco.beats, 16) && /mi_escala|escala\(/.test(sinComentarios(mel.code)) && /mi_acorde\(|acorde\(/.test(sinComentarios(aco.code)) && acordesDe(aco).length >= 3 },
        hint: (x) => { const { mel, aco } = mias(x); return mel && aco && mel.ok && aco.ok ? `Melodía: ${mel.beats} de 16 tiempos · Acordes: ${aco.beats} de 16 tiempos, ${acordesDe(aco).length} de 3 distintos.` : undefined },
      },
    },
    {
      title: 'All You Need Is def',
      robotGif: 'boombox.gif',
      text: '¡Misterio resuelto! Hoy aprendiste a construir máquinas con `def`, a ponerles perillas con **parámetros** y a que entreguen un resultado con `return`. ¡Y con ellas hiciste acordes, escalas y efectos!\n[[Préstale uno de tus pedales a quien tengas al lado]] y escucha cómo suena en su canción.\nYa tienes ritmo, melodía, acordes y tus propias herramientas. La próxima clase... [[¡vamos a hacer la canción final!]]',
      imagen: 'bingo.gif',
    },
  ],
}

/** Tipos de acorde distintos que suenan (por la forma del acorde, no por su fundamental). */
function tipos(c: TaskCtx['cells'][number]) {
  return new Set(c.events.filter((e) => e.pitches.length >= 3).map((e) => e.pitches.map((p) => p - e.pitches[0]).join())).size
}
function PRUEBA_ESCALA() {
  return [
    { expr: 'escala(60, [2, 2, 1, 2, 2, 2])', expect: [60, 62, 64, 65, 67, 69, 71], hint: 'escala(60, escala_mayor) debería entregar [60, 62, 64, 65, 67, 69, 71].' },
    { expr: 'escala(57, [2, 1, 2, 2, 1, 2])', expect: [57, 59, 60, 62, 64, 65, 67], hint: 'Con la escala menor no funciona: usa las variables fundamental y tipo, no números fijos.' },
  ]
}
