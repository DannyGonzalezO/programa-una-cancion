import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { acordesDe, casi, clasesDeTono, deGrupo, notes, tieneFor, type Lesson, type TaskCtx } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// En esta clase las ayudas de teoría están apagadas: las escalas y los acordes los arma el estudiante (o la función incluida).

const EJ_LISTA = '# Una lista guarda varias cosas en orden, entre corchetes\nlista = [60, 62, 64]\n\nplay(lista[0], 1)\nplay(lista[1], 1)\nplay(lista[2], 1)\n'
const EJ_ESCALA = '# Una escala en una lista\nlista = [60, 62, 64, 65, 67, 69, 71, 72]\n\nplay(lista[0], 1)\nplay(lista[1], 1)\nplay(lista[2], 1)\nplay(lista[3], 1)\nplay(lista[4], 1)\nplay(lista[5], 1)\nplay(lista[6], 1)\nplay(lista[7], 1)\n'
const DO_MAYOR = 'do_mayor = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84]\n'
const ACT1 = '# Escala de Do mayor, dos octavas\n' + DO_MAYOR + 'lista = do_mayor\n\n# Haz una melodía llamando a la lista con índices:\nplay(lista[8], 1)\nplay(lista[9], 1)\nplay(lista[8], 1)\nplay(lista[9], 1)\nplay(lista[8], 0.5)\nplay(lista[9], 0.5)\nplay(lista[6], 1)\n'
const ESCALAS = '# Tres escalas distintas\n' + DO_MAYOR + 'mi_mayor = [64, 66, 68, 69, 71, 73, 75, 76, 78, 80, 81, 83, 85, 87, 88]\ndo_menor = [60, 62, 63, 65, 67, 68, 70, 72, 74, 75, 77, 79, 80, 82, 84]\n\n# Cambia esta línea y escucha la MISMA melodía en otra escala\nlista = do_mayor\n\nplay(lista[8], 1)\nplay(lista[9], 1)\nplay(lista[8], 1)\nplay(lista[9], 1)\nplay(lista[8], 0.5)\nplay(lista[9], 0.5)\nplay(lista[6], 1)\n'
const ACORDES = '# Un acorde es una lista de notas que suenan juntas\nDo = 60\nMi = 64\nSol = 67\nFa = 65\nLa = 69\nDo_agudo = 72\n\nDo_mayor = [Do, Mi, Sol]\nFa_mayor = [Fa, La, Do_agudo]\n\nplay(Do_mayor, 1)\nplay(Fa_mayor, 1)\nplay(Fa_mayor, 1)\nplay(Do_mayor, 1)\n'
const ACT_ACORDES = '# Crea al menos 3 acordes distintos y toca una progresión\nDo_mayor = [60, 64, 67]\n\n# Tus acordes aquí:\n\n\n# Tu progresión (usa play con cada acorde):\n'
const FOR_MELODIA = '# for recorre una lista: toma un elemento a la vez\nsol = 67\nla = 69\ndo_agudo = 72\nsi = 71\n\nmelodia = [sol, sol, la, sol, do_agudo, si]\n\nfor nota in melodia:\n    play(nota, 1)\n'
const FOR_RITMO = '# Una lista para las notas y otra para las duraciones\nsol = 67\nla = 69\ndo_agudo = 72\nsi = 71\n\nmelodia = [sol, sol, la, sol, do_agudo, si]\nritmo = [0.5, 0.5, 1, 1, 1, 1]\n\n# range(len(melodia)) recorre las posiciones de la lista\nfor i in range(len(melodia)):\n    play(melodia[i], ritmo[i])\n'
const MODULO = '# Esta función viene incluida: tú solo la llamas\n# Los números son: la nota de inicio (60 = Do) y el tipo ("mayor" o "menor")\ncrear_modulo_musical(60, "mayor")\n'
const ARMONIA = '# Pega aquí lo que escribió el módulo musical (el botón «Copiar salida»)\n# y luego arma tu progresión con los acordes de tu escala\n\n'
const MELODIA = '# Melodía con notas de tu escala y al menos un for\n# Debe sonar en paralelo con tus acordes\n\n'
const PERCU = '# Percusión opcional\nbombo = 0\ncaja = 2\nhihat = 4\n\nfor i in range(4):\n    play(bombo, 1)\n    play(hihat, 0.5)\n    play(hihat, 0.5)\n    play(caja, 1)\n    play(hihat, 1)\n'

/** Clases de tono (0 a 11) de la escala que imprimió el módulo musical, si ya la imprimió. */
const escalaDelModulo = (x: TaskCtx) => {
  const m = x.cells[0].output.match(/escala_\w+ = \[([\d, ]+)\]/)
  return m ? clasesDeTono(m[1].split(',').map((n) => Number(n.trim()))) : null
}
const indices = (code: string) => new Set([...code.matchAll(/lista\[(\d+)\]/g)].map((m) => m[1])).size

const base = { ...MINIMO, editor: true, roll: true, instrument: true, cellPlay: true, loop: true, sound: true, lineCount: true, tabs: ['melodia'] as Group[] }

export const CLASE4: Lesson = {
  n: 4,
  name: 'Clase 4: Escalas y Listas',
  activity: 'Clase 4: Escalas y Listas',
  base,
  ayudas: false,
  project: () => ({ bpm: 100, cells: [newCell('melodia', 1, { title: 'Mi lista', code: EJ_LISTA })] }),
  steps: [
    {
      title: '¡Hola otra vez!',
      text: 'Hoy conoceremos las listas, una forma de guardar muchas cosas juntas. Con ellas armaremos escalas y acordes, y al final vas a crear una canción con tu grupo.',
    },
    {
      title: 'Una lista de notas',
      text: 'Una lista guarda varios valores en orden, entre corchetes y separados por comas. Es como una lista de compras, pero de notas.\nCada elemento tiene una posición, llamada índice. ¡Ojo! El primero es el 0, no el 1: lista[0] es el primer elemento.',
      focus: 'codigo',
    },
    {
      title: 'Una escala completa',
      text: 'Una escala es una lista de notas ordenadas. Esta tiene las notas de Do mayor, desde el Do (60) hasta el Do agudo (72).\nCada play usa un índice distinto para tocar un elemento. Reprodúcela y mira cómo se ilumina cada nota.',
      focus: 'codigo',
      code: EJ_ESCALA,
    },
    {
      title: 'Actividad 1: melodía con la escala',
      text: 'Ahora la lista tiene dos octavas: 15 notas, con índices del 0 al 14. Ya hay una melodía de ejemplo.\nInvéntate la tuya: usa al menos 4 índices distintos de lista[...] y cambia las duraciones a tu gusto.',
      focus: 'codigo',
      code: ACT1,
      task: { goal: 'Una melodía con al menos 4 índices distintos', check: (c, x) => x.cells[0].ok && indices(c) >= 4 && notes(c) >= 4 },
    },
    {
      title: 'Actividad 2: más escalas',
      text: 'Mira esta línea: lista = do_mayor. Apunta a una escala, y el resto del código usa lista.\nCámbiala por mi_mayor o do_menor y escucha: ¡la misma melodía suena muy distinta! Esa es la magia de las escalas.',
      focus: 'codigo',
      code: ESCALAS,
      task: { goal: 'Cambia lista para que apunte a otra escala', check: (c, x) => x.cells[0].ok && /^\s*lista\s*=\s*(?!do_mayor\b)[A-Za-z_]\w*/m.test(c) && indices(c) >= 3 },
    },
    {
      title: 'Los acordes',
      text: 'Un acorde es una lista de notas que suenan al mismo tiempo. Si pones una lista dentro de play, suenan todas juntas.\nEste ejemplo toca un acorde de Do mayor y uno de Fa mayor. Fíjate cómo el piano roll apila las notas.',
      focus: 'codigo',
      code: ACORDES,
    },
    {
      title: 'Actividad 3: tu progresión',
      text: 'Una progresión es una secuencia de acordes. Crea al menos 3 acordes distintos (cada uno con 3 notas) y toca una progresión con ellos.',
      focus: 'codigo',
      code: ACT_ACORDES,
      task: { goal: 'Una progresión con al menos 3 acordes distintos', check: (_c, x) => x.cells[0].ok && acordesDe(x.cells[0]).length >= 3 },
    },
    {
      title: 'El ciclo for con listas',
      text: 'El for sirve para recorrer una lista. En for nota in melodia, la variable nota toma un elemento de la lista en cada vuelta.\nAsí no hace falta escribir un play para cada nota. Reproduce el ejemplo.',
      focus: 'codigo',
      code: FOR_MELODIA,
    },
    {
      title: 'Actividad 4: melodía y ritmo',
      text: 'Ahora hay dos listas: una con las notas y otra con las duraciones. El for usa el mismo índice i para sacar la nota y su duración.\nCambia las notas y las duraciones para crear tu propia melodía.',
      focus: 'codigo',
      code: FOR_RITMO,
      task: { goal: 'Cambia la melodía y el ritmo', check: (c, x) => x.cells[0].ok && c.trim() !== FOR_RITMO.trim() && tieneFor(c) && /ritmo\[i\]/.test(c) && /melodia\[i\]/.test(c) },
    },
    {
      title: 'El módulo musical',
      text: 'Te presto una función especial: crear_modulo_musical. Le dices una nota de inicio y si la escala es mayor o menor, y ella te entrega la escala y los siete acordes que nacen de ella.\nNo necesitas saber cómo funciona, ¡solo llamarla! El resultado aparece abajo, en «Salida».',
      extras: ['crear_modulo_musical'],
      focus: 'codigo',
      code: MODULO,
      task: { goal: 'Reproduce la celda y mira la salida', check: (_c, x) => /acorde_I\b/.test(x.cells[0].output) },
    },
    {
      title: 'Actividad grupal: elige tu escala',
      text: 'Ahora, en grupo, elijan el ánimo de su canción: alegre (mayor), triste (menor) o de suspenso.\nCambien el 60 por la nota con la que quieren empezar (por ejemplo 65 es Fa) y «mayor» por «menor» si quieren. Miren la salida: ¡es la escala y los 7 acordes de su canción!',
      focus: 'codigo',
      task: { goal: 'Cambia la escala del módulo musical', check: (_c, x) => /# Grado/.test(x.cells[0].output) && !/DO MAYOR/.test(x.cells[0].output) },
    },
    {
      title: 'Los acordes de tu canción',
      text: 'Te abrí una celda de Armonía. Copia la salida del módulo (botón «Copiar salida») y pégala en esa celda. Ya tienes tus acordes.\nAhora arma una progresión: toca al menos 3 acordes distintos, de 8 tiempos o más en total.',
      unlock: { tabs: ['melodia', 'armonia'] },
      cells: [{ group: 'armonia', title: 'Acordes', code: ARMONIA }],
      tab: 'armonia',
      focus: 'codigo',
      task: {
        goal: 'Progresión de 3 acordes distintos de la escala elegida (8 tiempos o más)',
        check: (_c, x) => { const a = deGrupo(x, 'armonia')[0], esc = escalaDelModulo(x); return !!a && !!esc && a.ok && acordesDe(a).length >= 3 && a.beats >= 8 && a.events.every((e) => e.pitches.every((p) => esc.has(p % 12))) },
      },
    },
    {
      title: 'La melodía de tu canción',
      text: 'Ahora la melodía, en otra celda y en paralelo con tus acordes. Usa solo notas de tu escala y al menos un for (por ejemplo, recorriendo una lista).\nDebe durar lo mismo que tus acordes.',
      cells: [{ group: 'melodia', title: 'Melodía', code: MELODIA }],
      tab: 'melodia',
      focus: 'codigo',
      task: {
        goal: 'Melodía con notas de la escala, un for, y la misma duración que los acordes',
        check: (_c, x) => { const m = deGrupo(x, 'melodia')[1], a = deGrupo(x, 'armonia')[0], esc = escalaDelModulo(x); return !!m && !!a && !!esc && m.ok && tieneFor(m.code) && m.beats > 0 && casi(m.beats, a.beats) && m.events.every((e) => e.pitches.every((p) => esc.has(p % 12))) },
      },
    },
    {
      title: 'Opcional: percusión',
      text: 'Si te queda tiempo, ponle percusión a tu canción. Te dejé una celda de Ritmo con un patrón sencillo: ¡cámbialo a tu gusto!\nCuando quieras, escucha todo junto con «Reproducir todo».',
      unlock: { tabs: ['melodia', 'armonia', 'ritmo'] },
      cells: [{ group: 'ritmo', title: 'Percusión', code: PERCU }],
      tab: 'ritmo',
    },
    {
      title: '¡Terminaste!',
      text: '¡Qué buena clase! Hoy aprendiste a usar listas, índices y el for para recorrerlas, y descubriste que los acordes nacen de una escala.\nCompartan su canción con el resto del curso.',
    },
  ],
}


