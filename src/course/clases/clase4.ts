import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { DO_MAYOR, LA_MENOR, revisarEscala } from '../escalas'
import { MINIMO } from '../features'
import { acordesDe, casi, deGrupo, lista, sinComentarios, tieneFor, type Lesson, type TaskCell } from '../kit'

// CLASE EN BORRADOR (se abre con el código «borrador»): los textos se van a refinar.
// Recorrido: listas → for con listas → escala a mano e improvisación → acordes y grados → módulo musical.
// Las ayudas de teoría (escala_mayor…) están apagadas: aquí las escalas se arman a mano.

const SUELTAS = '# Mis notas favoritas\nnota1 = 60\nnota2 = 64\nnota3 = 67\nnota4 = 72\nnota5 = 69\nnota6 = 65\n# ...y todavía me faltan como 200\n'
const BANDA = '# Una lista guarda varias cosas en orden\nbanda = ["Bot Lennon", "Bingo", "Danny", "Javiera"]\n\nprint(banda[0])\nprint(banda[1])\n'
const NOTAS = '# Una lista de notas\nnotas = [60, 62, 64, 67, 69, 72]\n\nplay(notas[0], 1)\nplay(notas[2], 1)\nplay(notas[5], 2)\n'
const ACT_INDICES = '# Tus notas (todas suenan bien juntas)\nnotas = [60, 62, 64, 67, 69, 72]\n\n# Haz una melodía llamando a cada nota por su índice:\nplay(notas[0], 1)\n'
const CAMBIAR = '# Las listas se pueden cambiar\nnotas = [60, 64, 67]\n\nnotas[1] = 63       # cambia el elemento de la posición 1\nnotas.append(72)    # agrega un elemento al final\n\nplay(notas[0], 1)\nplay(notas[1], 1)\nplay(notas[2], 1)\nplay(notas[3], 1)\n'
const ACT_CAMBIAR = '# Esta es tu lista. ¡No cambies esta línea!\nnotas = [60, 64, 67]\n\n# 1. Cambia uno de sus elementos\n\n# 2. Agrega una nota nueva con append\n\n# 3. Toca las notas\nplay(notas[0], 1)\nplay(notas[1], 1)\nplay(notas[2], 1)\n'
const RANGE = '# i va tomando un número distinto en cada vuelta\nfor i in range(4):\n    print(i)\n'
const CUMPLE = '# Cumpleaños feliz\nsol = 67\nla = 69\nsi = 71\ndo = 72\n\ncumple = [sol, sol, la, sol, do, si]\n\nfor nota in cumple:\n    play(nota, 0.5)\n'
const ACT_MELODIA = '# Tu melodía: pon al menos 8 notas en la lista\nmelodia = [60, 62]\n\n# Escribe aquí el for que la recorre\n'
const CUMPLE_RITMO = '# Una lista para las notas y otra para las duraciones\nsol = 67\nla = 69\nsi = 71\ndo = 72\n\ncumple = [sol, sol, la, sol, do, si]\nritmo = [0.5, 0.5, 1, 1, 1, 2]\n\n# len(cumple) es el largo de la lista: 6\nfor i in range(len(cumple)):\n    play(cumple[i], ritmo[i])\n'
const ESCALA_0 = '# Un tono y un semitono\nescala = [60, 62, 63]\n'
const ESCALA_MAYOR = '# Escala de Do mayor: parte en 60\n# Saltos: T  T  ½T  T  T  T\nescala = [60]\n'
const ESCALA_MENOR = '# Escala de La menor: parte en 69\n# Saltos: T  ½T  T  T  ½T  T\nescala = [69]\n'
const FONDO = 'La_menor = [57, 60, 64]\nFa_mayor = [53, 57, 60]\nDo_mayor = [55, 60, 64]\nSol_mayor = [55, 59, 62]\n\nfor acorde in [La_menor, Fa_mayor, Do_mayor, Sol_mayor]:\n    play(acorde, 4)\n'
const ACORDES = '# Un acorde es una lista de notas\nDo_mayor = [60, 64, 67]\n\n# Con el for, suenan una por una\nfor nota in Do_mayor:\n    play(nota, 1)\n\nrest(1)\n\n# Sin el for, suenan todas juntas\nplay(Do_mayor, 4)\n'
const MI_MELODIA = '# Mi melodía: 16 tiempos con notas de la escala\n# escala[0] es la primera nota de la escala que elegiste\n'
const MIS_ACORDES = '# Mis acordes: 16 tiempos\n# acorde("I") es el primer acorde de la escala que elegiste\n'

const distintos = (c: TaskCell, nombre: string) => new Set(c.events.flatMap((e) => (e.src ?? []).filter((s) => s.list === nombre).map((s) => s.index))).size
const usaLista = (c: TaskCell, nombre: string) => c.events.every((e) => e.src?.some((s) => s.list === nombre))
const usaModulo = (code: string) => !/^\s*escala\s*=|\.append\(|def\s+acorde/m.test(sinComentarios(code))
const escala = (x: { cells: TaskCell[] }) => lista(x.cells[0], 'escala')

const base = { ...MINIMO, editor: true, roll: true, instrument: true, cellPlay: true, loop: true, sound: true, lineCount: true, guiaNotas: true, tabs: ['melodia'] as Group[] }

export const CLASE4: Lesson = {
  n: 4,
  name: 'Clase 4: Escalas y Listas',
  activity: 'Clase 4: Escalas y Listas',
  base,
  ayudas: false,
  project: () => ({ bpm: 100, modulo: { tonica: 0, tipo: 'mayor' }, cells: [newCell('melodia', 1, { title: 'Mis notas', code: SUELTAS })] }),
  steps: [
    // ---- 1. Listas (~25 min con la introducción) ----
    {
      title: '¡Tengo la cabeza hecha un lío!',
      robotGif: 'cabeza.gif',
      text: '¡Hola otra vez! Estuve ordenando mi memoria, y encontré esto: [[una variable para cada nota]]. nota1, nota2, nota3...\n¿Te imaginas una canción de 200 notas? ¡Serían 200 variables! Tiene que haber una mejor forma de [[guardar muchas cosas juntas]].',
      focus: 'codigo',
    },
    {
      title: 'Las listas',
      robotGif: 'cabeza.gif',
      text: '[[BZZzT- ouch!]] `nueva... información... computacional......`\n¡Listas! Una **lista** guarda [[varias cosas en orden]], bajo un solo nombre. Se escribe entre corchetes, separando cada elemento con comas.\nCada elemento tiene un número que dice su posición: su **índice**. ¡Ojo! [[Los índices parten desde el 0]]. Por eso `banda[0]` es el primero de la banda... ¡o sea, yo!',
      code: BANDA,
      herramienta: 'lista',
      focus: 'herramienta',
    },
    {
      title: 'Una lista de notas',
      robotGif: 'mirando.gif',
      text: 'Si una lista guarda cualquier cosa, ¡también puede guardar notas!\n`notas[0]` es la primera nota de la lista, y `notas[5]` es la sexta. [[Reproduce el ejemplo y fíjate en qué casilla se prende cada vez.]]',
      code: NOTAS,
      herramienta: 'lista',
      probar: ['sonar'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad 1: Here, There and Everywhere',
      robotGif: 'boombox.gif',
      text: 'Ahora tú: haz una melodía saltando de un lado a otro de la lista. [[Escribe al menos 6 líneas `play`, usando 4 índices distintos o más.]]\nPuedes repetir índices, y cambiar las duraciones como quieras.',
      code: ACT_INDICES,
      herramienta: 'lista',
      focus: 'codigo',
      task: {
        goal: 'Una melodía de 6 notas o más, con al menos 4 índices distintos',
        check: (_c, x) => { const c = x.cells[0]; return c.ok && c.events.length >= 6 && distintos(c, 'notas') >= 4 },
        hint: ({ cells: [c] }) => (c.ok ? `Notas: ${c.events.length} de 6 · índices distintos: ${distintos(c, 'notas')} de 4.` : undefined),
      },
    },
    {
      title: 'Las listas cambian',
      robotGif: 'mirando.gif',
      text: 'Las listas no son fijas, puedes cambiarlas cuando quieras:\n[[Cambiar un elemento:]] `notas[1] = 63` pone un 63 en la posición 1.\n[[Agregar uno al final:]] `notas.append(72)` suma un 72 a la lista. **append** significa "agregar" en inglés.\nReproduce el ejemplo y compara la lista que está escrita con la que aparece abajo.',
      code: CAMBIAR,
      herramienta: 'lista',
      probar: ['sonar'],
      focus: 'codigo',
    },
    {
      title: 'Actividad 2: Get Back',
      robotGif: 'caminando.gif',
      text: 'Esta lista quedó aburrida. Sin tocar la línea donde se crea:\n[[1. Cambia uno de sus elementos]] usando su índice.\n[[2. Agrega una nota nueva]] con `append`.\n[[3. Toca también la nota que agregaste]]. ¿Qué índice le tocó?',
      code: ACT_CAMBIAR,
      herramienta: 'lista',
      focus: 'codigo',
      task: {
        goal: 'Cambia un elemento, agrega otro con append y toca la nota nueva',
        check: (c, x) => {
          const l = lista(x.cells[0], 'notas') ?? [], code = sinComentarios(c)
          return x.cells[0].ok && /^\s*notas\s*=\s*\[60, 64, 67\]/m.test(code) && l.length >= 4 && [60, 64, 67].some((n, i) => l[i] !== n) &&
            x.cells[0].events.some((e) => e.src?.some((s) => s.list === 'notas' && s.index >= 3))
        },
        hint: ({ cells: [c] }) => {
          const l = lista(c, 'notas') ?? []
          if (!c.ok) return undefined
          if (![60, 64, 67].some((n, i) => l[i] !== n)) return 'Falta cambiar un elemento, por ejemplo: notas[1] = 65'
          if (l.length < 4) return 'Falta agregar una nota, por ejemplo: notas.append(72)'
          return 'Falta tocar la nota nueva: está en notas[3]'
        },
      },
    },
    // ---- 2. for con listas (~20 min) ----
    {
      title: 'El secreto del for',
      robotGif: 'cabeza.gif',
      text: 'Hay algo que no te conté del ciclo `for`... ¿Te has preguntado qué es la **i** de `for i in range(4):`?\n[[Es una variable que va cambiando en cada vuelta.]] `range(4)` entrega los números 0, 1, 2 y 3, y la **i** los va tomando [[uno por uno]]. Mira la "Salida", debajo del código.\nEntonces, si puede recorrer esos números... ¡también puede recorrer una lista!',
      code: RANGE,
      focus: 'codigo',
    },
    {
      title: 'Cumpleaños feliz',
      robotGif: 'boombox.gif',
      text: 'Aquí la lista tiene las notas del cumpleaños feliz. [[En cada vuelta, la variable `nota` toma el siguiente elemento de la lista]], y el `play` la toca.\n¡Seis notas con un solo `play`! [[Reprodúcelo y sigue las casillas.]]',
      code: CUMPLE,
      herramienta: 'lista',
      probar: ['sonar'],
      focus: 'herramienta',
    },
    {
      title: 'Actividad 3: The Long and Winding Road',
      robotGif: 'boombox.gif',
      text: 'Es tu turno de hacer un camino largo: [[completa la lista con al menos 8 notas]], y luego [[escribe un `for` que la recorra y la toque]].\nPuedes buscar las notas con el piano de abajo. Y recuerda la sangría: ¡con la tecla Tab!',
      code: ACT_MELODIA,
      herramienta: 'lista',
      focus: 'codigo',
      task: {
        goal: 'Una lista de 8 notas o más, recorrida con un for',
        check: (c, x) => { const k = x.cells[0]; return k.ok && tieneFor(c) && k.listas.some((l) => l.values.length >= 8 && distintos(k, l.name) >= 8) },
        hint: ({ cells: [c] }) => {
          if (!c.ok) return undefined
          const n = lista(c, 'melodia')?.length ?? 0
          return n < 8 ? `Tu lista tiene ${n} notas.` : 'La lista está lista: falta el for, por ejemplo «for nota in melodia:», y adentro un play(nota, 1).'
        },
      },
    },
    {
      title: 'Desafío: con ritmo',
      robotGif: 'mirando.gif',
      text: '¿Notaste que en el cumpleaños feliz [[todas las notas duraban lo mismo]]? Se arregla con una segunda lista, para las duraciones.\nAquí la `i` es el índice, y sirve para las dos listas a la vez: `cumple[i]` es la nota, y `ritmo[i]` es su duración.\nEste paso es opcional: [[si te queda tiempo, vuelve a tu melodía con ◀ y agrégale su propia lista de ritmo.]]',
      code: CUMPLE_RITMO,
      herramienta: 'lista',
      focus: 'herramienta',
    },
    // ---- 3. La escala a mano (~25 min) ----
    {
      title: 'Tonos y semitonos',
      robotGif: 'caminando.gif',
      text: 'Descansemos del reproductor un momento. ¡Vamos a medir el piano!\nPasar a la tecla de al lado, contando las negras, es subir un **semitono** (½T): [[sumar 1]].\nSaltarse una tecla es subir un **tono** (T): [[sumar 2]].\nMira los saltos dibujados sobre el piano: del 60 al 62 hay un tono, y del 62 al 63 un semitono. [[Cambia los números de la lista y mira qué pasa.]]',
      cells: [{ group: 'melodia', title: 'Mi escala', code: ESCALA_0 }],
      replace: true,
      unlock: { roll: false, cellPlay: false, lineCount: false },
      herramienta: 'escala',
      focus: 'instrumento',
    },
    {
      title: 'Actividad 4: tu primera escala',
      robotGif: 'mirando.gif',
      text: 'Una **escala** es [[un grupo de notas ordenadas]] con las que se hacen las melodías. La primera se llama **tónica**, y es la que le da el nombre.\nTodas las escalas mayores tienen la misma receta de saltos: [[T, T, ½T, T, T, T]].\n[[Parte en el 60 y completa la lista hasta tener 7 notas.]] El piano se irá pintando contigo. Cuando termines, ¡mira de qué color son las teclas!',
      code: ESCALA_MAYOR,
      herramienta: 'escala',
      focus: 'instrumento',
      task: {
        goal: 'La escala de Do mayor: 7 notas desde el 60',
        check: (_c, x) => revisarEscala(escala(x), DO_MAYOR).ok,
        hint: (x) => revisarEscala(escala(x), DO_MAYOR).hint,
      },
    },
    {
      title: 'Actividad 5: el lado menor',
      robotGif: 'cabeza.gif',
      text: 'Las escalas menores suelen sonar más tristes o misteriosas. Su receta es otra: [[T, ½T, T, T, ½T, T]].\nAhora [[arma la escala de La menor: parte en el 69]], que es un La, y llega a 7 notas.\n¿Te suenan conocidas esas teclas? Son las mismas de Do mayor, pero [[parten desde otra nota]].',
      code: ESCALA_MENOR,
      herramienta: 'escala',
      focus: 'instrumento',
      task: {
        goal: 'La escala de La menor: 7 notas desde el 69',
        check: (_c, x) => revisarEscala(escala(x), LA_MENOR).ok,
        hint: (x) => revisarEscala(escala(x), LA_MENOR).hint,
      },
    },
    {
      title: 'Actividad 6: Come Together',
      robotGif: 'boombox.gif',
      text: '¡Llegó la hora de tocar! Preparé unos acordes que usan [[las mismas notas de tu escala]]. Presiona **Tocar acordes de fondo**, y [[toca encima con el piano, usando las teclas pintadas]].\nNo hay notas malas: escucha, prueba, repite lo que te guste. La tecla rosada es la tónica, y sirve para descansar.\nEsto no se graba, así que toca con confianza.',
      cells: [{ group: 'armonia', title: 'Acordes de fondo', code: FONDO, sound: 'synth', oculta: true }],
      herramienta: 'improvisar',
      focus: 'herramienta',
      task: { goal: 'Toca 12 notas de tu escala mientras suenan los acordes', check: (_c, x) => x.improvisadas >= 12 },
    },
    // ---- 4. Acordes y grados (~15 min) ----
    {
      title: 'Un acorde es una lista',
      robotGif: 'mirando.gif',
      text: '¿Qué tenían esos acordes de fondo? Un **acorde** son [[3 o más notas que suenan al mismo tiempo]]. ¿Y cómo guardamos varias notas juntas? ¡Con una lista!\nSi la recorres con un `for`, suenan una por una. [[Si le das la lista completa a `play`, suenan todas juntas.]] Reproduce el ejemplo y compara.',
      cells: [{ group: 'melodia', title: 'Un acorde', code: ACORDES }],
      replace: true,
      unlock: { roll: true, cellPlay: true, lineCount: true },
      herramienta: 'lista',
      probar: ['sonar'],
      focus: 'codigo',
    },
    {
      title: 'Los grados de la escala',
      robotGif: 'cabeza.gif',
      text: '¿Y qué acordes suenan bien juntos? Una buena forma de partir: [[los que se arman solo con notas de la misma escala]]. Son 7, uno por cada nota, y se llaman **grados**.\nSe escriben con números romanos: en MAYÚSCULA los acordes mayores, en minúscula los menores, y con ° los disminuidos.\n[[Haz clic en los acordes y escucha.]] ¿Cuál suena más alegre? ¿Y más tenso?\nCómo se construye cada uno por dentro es el misterio de la próxima clase.',
      herramienta: 'grados',
      probar: ['acordes'],
      focus: 'herramienta',
    },
    // ---- 5. Módulo musical (~30 min) ----
    {
      title: 'Actividad 7: tu melodía por índices',
      robotGif: 'caminando.gif',
      text: '¡Mira lo que encontré! Un **módulo musical**: [[eliges una nota de inicio y si es mayor o menor, y él arma la escala por ti]]. La guarda en una lista llamada `escala`, con 15 notas.\n[[Elige tu escala y haz una melodía de 16 tiempos]] con `escala[0]`, `escala[1]`... Puedes escribirla, o hacer clic en las notas del módulo para agregarlas.\nY si quieres ahorrar líneas, ¡recorre tus índices con un `for`!',
      cells: [{ group: 'melodia', title: 'Mi melodía', code: MI_MELODIA }],
      replace: true,
      extras: ['modulo'],
      herramienta: 'modulo',
      focus: 'herramienta',
      task: {
        goal: 'Una melodía de 16 tiempos con escala[...], usando al menos 4 índices distintos',
        check: (c, x) => { const m = x.cells[0]; return m.ok && usaModulo(c) && casi(m.beats, 16) && usaLista(m, 'escala') && distintos(m, 'escala') >= 4 },
        hint: ({ cells: [m] }) => {
          if (!m.ok) return undefined
          if (!usaModulo(m.code)) return 'Usa la escala que entrega el módulo, sin crear ni cambiar la lista «escala».'
          if (!usaLista(m, 'escala')) return 'Todas las notas deben salir de escala[...], sin números de nota escritos a mano.'
          return `Tiempos: ${m.beats} de 16 · índices distintos: ${distintos(m, 'escala')} de 4.`
        },
      },
    },
    {
      title: 'Actividad 8: With a Little Help from My Chords',
      robotGif: 'boombox.gif',
      text: 'Tu melodía necesita compañía. En la pestaña **Armonía** hay una celda para tus acordes: `acorde("I")` es el primer grado de tu escala, `acorde("V")` el quinto...\n[[Arma una progresión de 16 tiempos, con al menos 3 acordes distintos.]] Haz clic en los acordes del módulo para agregarlos.\n¿No sabes por dónde partir? Prueba con I, V, vi, IV. Y dale a **Reproducir todo** para escucharla junto a tu melodía.',
      unlock: { tabs: ['melodia', 'armonia'] },
      cells: [{ group: 'armonia', title: 'Mis acordes', code: MIS_ACORDES }],
      tab: 'armonia',
      herramienta: 'modulo',
      focus: 'herramienta',
      task: {
        goal: 'Una progresión de 16 tiempos con al menos 3 acordes distintos',
        cell: 1,
        check: (c, x) => { const a = deGrupo(x, 'armonia')[0]; return !!a && a.ok && usaModulo(c) && /acorde\(/.test(sinComentarios(c)) && casi(a.beats, 16) && a.events.every((e) => e.pitches.length === 3) && acordesDe(a).length >= 3 },
        hint: (x) => { const a = deGrupo(x, 'armonia')[0]; return a?.ok ? `Tiempos: ${a.beats} de 16 · acordes distintos: ${acordesDe(a).length} de 3.` : undefined },
      },
    },
    {
      title: 'Actividad final: Across the Universe',
      robotGif: 'cabeza.gif',
      text: 'Ahora viene la magia. Tu código no dice qué notas tocar, [[dice qué lugar de la escala usar]]. Entonces... ¿qué pasa si cambiamos la escala?\n[[Dale a "Reproducir todo" y, sin tocar el código, cambia la nota de inicio y pasa de mayor a menor.]] Escucha tu canción en al menos 3 tonalidades.\nLa canción es la misma, pero suena distinta. ¡Quédate con tu versión favorita!',
      herramienta: 'tonalidades',
      focus: 'herramienta',
      task: {
        goal: 'Escucha tu canción completa en 3 tonalidades, sin cambiar el código',
        check: (_c, x) => x.tonalidades >= 3 && x.cells.length >= 2 && x.cells.every((c) => c.ok && c.beats > 0),
        hint: (x) => (x.cells.some((c) => c.ok && c.beats === 0) ? 'Todavía te falta la melodía o los acordes: vuelve con ◀ para completarlos.' : `Llevas ${x.tonalidades} de 3. Cambia la tonalidad mientras suena «Reproducir todo».`),
      },
    },
    {
      title: 'Hello, Goodbye',
      robotGif: 'boombox.gif',
      text: '¡Mi cabeza está mucho más ordenada! Hoy guardaste notas en **listas**, las recorriste con `for`, armaste **escalas** contando teclas, y compusiste una canción que [[puede cambiar de tonalidad sin cambiar su código]].\n[[Muéstrale tu versión favorita a quien tengas al lado]], y pregúntale cuál eligió y por qué.\nEse módulo musical me dejó pensando... ¿Cómo hará los acordes? ¿Podríamos construir uno nosotros? Lo averiguaremos en la próxima clase.',
      imagen: 'bingo.gif',
    },
  ],
}
