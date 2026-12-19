import { newCell } from '../../project/store'
import type { Group } from '../../project/types'
import { MINIMO } from '../features'
import { acordesDe, casi, clasesDeTono, cuentaDef, deGrupo, tieneDef, type Lesson, type TaskCell } from '../kit'

// TEXTOS PROVISORIOS: sirven para probar la dinámica; se van a refinar.
// En esta clase las ayudas de teoría están apagadas: el estudiante escribe sus propias funciones de acordes y escalas.

const DEF_MAYOR = '# DEFINICIÓN de la función acorde_mayor\n# primera_nota es el ingrediente; el return es lo que la función entrega\ndef acorde_mayor(primera_nota):\n    segunda_nota = primera_nota + 4\n    tercera_nota = primera_nota + 7\n    return [primera_nota, segunda_nota, tercera_nota]\n'
const SOLO_DEF = DEF_MAYOR + '\n# Reproduce: ¡no suena nada! Definir una función no la usa.\n'
const USO = DEF_MAYOR + '\n# USO de la función\ndo = 60\ndo_mayor = acorde_mayor(do)\nplay(do_mayor, 2)\n'
const ACT_MAYOR = '# Completa los semitonos que faltan (mira el ejemplo de antes)\ndef acorde_mayor(primera_nota):\n    segunda_nota = primera_nota + ___\n    tercera_nota = primera_nota + ___\n    return [primera_nota, segunda_nota, tercera_nota]\n\nplay(acorde_mayor(60), 2)\n'
const ACT_USAR = DEF_MAYOR + '\n# Usa acorde_mayor con 4 notas distintas\nplay(acorde_mayor(60), 1)\n'
const ACT_MENOR = DEF_MAYOR + '\n# Escribe aquí acorde_menor: se parece mucho, solo cambia un número\n\n\nplay(acorde_mayor(60), 1)\n'
const ACT_GENERAL = '# Dos funciones casi iguales... ¿se pueden juntar en una?\ndef acorde_mayor(fundamental):\n    return [fundamental, fundamental + 4, fundamental + 7]\n\ndef acorde_menor(fundamental):\n    return [fundamental, fundamental + 3, fundamental + 7]\n\n# Escribe aquí acorde(fundamental, tercera): la distancia de la tercera es un parámetro\n\n\nplay(acorde_mayor(60), 1)\nplay(acorde_menor(60), 1)\n'
const ACT_QUINTA = '# Ahora la quinta también puede cambiar. Escribe acorde(fundamental, tercera, quinta=7):\n# quinta=7 es un valor por defecto: si no lo dices, vale 7\n\n\n# Un acorde disminuido tiene tercera 3 y quinta 6\n'
const ESCALAS = '# Una función con un for: escala_mayor\ndef escala_mayor(fundamental):\n    intervalos = [0, 2, 4, 5, 7, 9, 11, 12]\n    escala = []\n    for i in intervalos:\n        escala.append(fundamental + i)\n    return escala\n\n# Ahora tú: escribe escala_menor con los intervalos de la menor\n# 0, 2, 3, 5, 7, 8, 10, 12\n\n\nprint(escala_mayor(60))\n'
const ACT_EXPANDIR = '# expandir_escala repite una escala en varias octavas\n# Por ejemplo, ([60, 62], 2) entrega [60, 62, 72, 74]\ndef expandir_escala(escala_inicial, num_octavas):\n    nueva_escala = []\n    # Completa: para cada octava, y para cada nota, suma 12 * octava\n    return nueva_escala\n\nprint(expandir_escala([60, 62, 64], 2))\n'
const MEL_RITMO = '# Una función que recibe dos listas: la melodía y el ritmo\ndef melodia_ritmo(melodia, ritmo):\n    for i in range(len(melodia)):\n        play(melodia[i], ritmo[i])\n\nsol = 67\nla = 69\ndo_agudo = 72\nsi = 71\n\nmelodia_cumple = [sol, sol, la, sol, do_agudo, si]\nritmo_cumple = [0.5, 0.5, 1, 1, 1, 1]\nmelodia_ritmo(melodia_cumple, ritmo_cumple)\n\n# Ahora usa la misma función con otra melodía y otro ritmo\n'
const SECCIONES = '# Funciones sin ingredientes: guardan un trozo de música con nombre\ndef primera_seccion():\n    play(60, 1)\n    play(63, 1)\n    play(63, 1)\n    play(60, 1)\n\ndef segunda_seccion():\n    play(65, 1)\n    play(67, 1)\n    play(69, 1)\n    play(67, 1)\n\ndef ultima_seccion():\n    play(63, 1)\n    play(62, 1)\n    play(61, 1)\n    play(60, 1)\n\nprimera_seccion()\nsegunda_seccion()\nprimera_seccion()\nultima_seccion()\n'
const GUIA = '# La guía te dice qué acorde formar en cada grado\nguia_de_acordes(57, "menor")\n'
const ACORDES_TRISTES = '# Tu función de acordes (con tercera y quinta)\ndef acorde(fundamental, tercera, quinta=7):\n    return [fundamental, fundamental + tercera, fundamental + quinta]\n\n# Forma los acordes que pide la guía, por ejemplo:\nacorde_i = acorde(57, 3)\n\n# Elige al menos 2 y tócalos con play:\nplay(acorde_i, 4)\n'
const MELODIA_TRISTE = '# Melodía triste: elige un camino\n# Camino 1: arpegio(acorde, duracion) toca las notas de un acorde una por una\n# Camino 2: transponer(melodia, semitonos) sube o baja toda una melodía\n# Tu melodía debe durar lo mismo que tus acordes\n\n'

const NOTAS_LA_MENOR = [57, 59, 60, 62, 64, 65, 67]
const ESCALA_PCS = clasesDeTono(NOTAS_LA_MENOR)
/** Los siete acordes (como clases de tono) que nacen de la escala de La menor. */
const TRIADAS = NOTAS_LA_MENOR.map((_, i) => [0, 2, 4].map((k) => NOTAS_LA_MENOR[(i + k) % 7] % 12).sort((a, b) => a - b).join())
const esTriada = (p: number[]) => TRIADAS.includes([...new Set(p.map((n) => n % 12))].sort((a, b) => a - b).join())
const soloEscala = (c: TaskCell) => c.events.every((e) => e.pitches.every((p) => ESCALA_PCS.has(p % 12)))

const base = { ...MINIMO, editor: true, roll: true, instrument: true, cellPlay: true, loop: true, sound: true, lineCount: true, tabs: ['melodia'] as Group[] }

export const CLASE5: Lesson = {
  n: 5,
  name: 'Clase 5: Funciones y Acordes',
  activity: 'Clase 5: Funciones y Acordes',
  base,
  ayudas: false,
  project: () => ({ bpm: 120, cells: [newCell('melodia', 1, { title: 'Mi función', code: SOLO_DEF })] }),
  steps: [
    {
      title: '¡Hola otra vez!',
      text: 'Hoy conoceremos las funciones. Una función es como una fábrica: le entregas unos ingredientes, ella sigue una receta y te devuelve algo.\nEn esta clase tú vas a construir tus propias fábricas de acordes y escalas.',
    },
    {
      title: 'Definir una función',
      text: 'Esta es la definición de una función: acorde_mayor. Se escribe con def, un nombre y entre paréntesis los ingredientes (parámetros).\nLo que está con sangría es la receta, y return es lo que la función entrega. Reproduce la celda: ¡no suena nada! Definir una función es solo escribir la receta.',
      focus: 'codigo',
    },
    {
      title: 'Usar una función',
      text: 'Para que la receta se use hay que llamar a la función por su nombre, con los ingredientes entre paréntesis.\nAquí le damos el do (60) a acorde_mayor, y ella nos entrega el acorde completo. ¡Ahora sí suena!',
      focus: 'codigo',
      code: USO,
    },
    {
      title: 'Actividad 1: tu acorde mayor',
      text: 'Un acorde mayor se forma con la nota fundamental, otra 4 semitonos más arriba y otra 7 más arriba. Completa los números que faltan (___) para que la función haga bien su trabajo.',
      focus: 'codigo',
      code: ACT_MAYOR,
      task: {
        goal: 'Completa acorde_mayor para que dé [60, 64, 67] con 60',
        tests: [
          { expr: 'acorde_mayor(60)', expect: [60, 64, 67] },
          { expr: 'acorde_mayor(62)', expect: [62, 66, 69] },
        ],
      },
    },
    {
      title: 'Actividad 2: úsala varias veces',
      text: 'Lo bueno de una función es que se puede usar las veces que quieras con ingredientes distintos.\nToca 4 acordes mayores diferentes usando acorde_mayor con 4 notas distintas.',
      focus: 'codigo',
      code: ACT_USAR,
      task: { goal: 'Toca 4 acordes mayores distintos', check: (_c, x) => x.cells[0].ok && acordesDe(x.cells[0]).length >= 4 },
    },
    {
      title: 'Actividad 3: el acorde menor',
      text: 'El acorde menor se parece mucho al mayor: la tercera nota baja un semitono, de +4 a +3. Escribe la función acorde_menor.\nFíjate cuánto código repetido: eso nos va a servir en el siguiente paso.',
      focus: 'codigo',
      code: ACT_MENOR,
      task: {
        goal: 'Escribe acorde_menor: con 60 debe dar [60, 63, 67]',
        tests: [
          { expr: 'acorde_menor(60)', expect: [60, 63, 67] },
          { expr: 'acorde_menor(62)', expect: [62, 65, 69] },
        ],
      },
    },
    {
      title: 'Actividad 4: una sola función',
      text: 'Tus dos funciones se repiten casi todo. La única diferencia es un número. ¿Y si ese número fuera un ingrediente más?\nEscribe acorde(fundamental, tercera): la fundamental, la tercera, y +7 para la quinta.',
      focus: 'codigo',
      code: ACT_GENERAL,
      task: {
        goal: 'Escribe acorde(fundamental, tercera): acorde(60, 4) mayor y acorde(60, 3) menor',
        tests: [
          { expr: 'acorde(60, 4)', expect: [60, 64, 67] },
          { expr: 'acorde(60, 3)', expect: [60, 63, 67] },
        ],
      },
    },
    {
      title: 'Actividad 5: el acorde disminuido',
      text: 'Hay otro acorde: el disminuido, que tiene tercera 3 y quinta 6. Para formarlo, la quinta también tiene que ser un ingrediente. Le damos un valor por defecto: quinta=7, que se usa si no dices otra cosa.\nEscribe acorde(fundamental, tercera, quinta=7).',
      focus: 'codigo',
      code: ACT_QUINTA,
      task: {
        goal: 'acorde(71, 3, 6) debe dar [71, 74, 77] y acorde(60, 4) debe dar [60, 64, 67]',
        tests: [
          { expr: 'acorde(71, 3, 6)', expect: [71, 74, 77] },
          { expr: 'acorde(60, 4)', expect: [60, 64, 67] },
        ],
      },
    },
    {
      title: 'Actividad 6: escalas con for',
      text: 'Las funciones también pueden contener un for. Esta escala_mayor recorre una lista de intervalos y va armando la escala con append, que agrega un elemento al final de una lista.\nEscribe escala_menor con los intervalos 0, 2, 3, 5, 7, 8, 10, 12.',
      focus: 'codigo',
      code: ESCALAS,
      task: {
        goal: 'Escribe escala_menor: con 60 debe dar la escala de Do menor',
        tests: [
          { expr: 'escala_menor(60)', expect: [60, 62, 63, 65, 67, 68, 70, 72] },
          { expr: 'escala_menor(57)', expect: [57, 59, 60, 62, 64, 65, 67, 69] },
        ],
      },
    },
    {
      title: 'Actividad 7: expandir una escala',
      text: 'Las funciones pueden recibir listas. Escribe expandir_escala(escala_inicial, num_octavas): repite la escala subiendo 12 semitonos por cada octava.\nLos print se ven abajo, en «Salida».',
      focus: 'codigo',
      code: ACT_EXPANDIR,
      task: {
        goal: 'expandir_escala([60, 62], 2) debe dar [60, 62, 72, 74]',
        tests: [
          { expr: 'expandir_escala([60, 62], 2)', expect: [60, 62, 72, 74] },
          { expr: 'expandir_escala([60], 3)', expect: [60, 72, 84] },
        ],
      },
    },
    {
      title: 'Melodía y ritmo con una función',
      text: 'Con lo que aprendiste en la clase anterior, esta función recibe una lista de notas y una de duraciones, y toca la melodía completa.\nUsa melodia_ritmo con otra melodía y otro ritmo, ¡y crea tu propia canción!',
      focus: 'codigo',
      code: MEL_RITMO,
      task: { goal: 'Usa melodia_ritmo con tu propia melodía y ritmo', check: (c, x) => x.cells[0].ok && tieneDef(c) && (c.match(/melodia_ritmo\(/g) ?? []).length >= 2 && x.cells[0].events.length >= 10 },
    },
    {
      title: 'Funciones para tus secciones',
      text: 'Una función sin ingredientes sirve para ponerle nombre a un trozo de música. Aquí, primera_seccion() toca una frase.\nAsí armas una canción como un rompecabezas: primera, segunda, primera, última. Agrega una cuarta función de sección (con la música que quieras) y úsala en tu canción.',
      focus: 'codigo',
      code: SECCIONES,
      task: { goal: 'Agrega una cuarta función de sección y llámala', check: (c, x) => x.cells[0].ok && cuentaDef(c) >= 4 && (c.match(/^\w+\(\)\s*$/gm) ?? []).length >= 5 && x.cells[0].beats >= 8 },
    },
    {
      title: 'Canción triste: la guía',
      text: 'Ahora vamos a componer una canción triste en La menor. Te presto la función guia_de_acordes, que te dice qué acorde formar en cada grado de la escala.\nReproduce la celda y lee la salida: eso es lo que tienes que construir.',
      extras: ['guia_de_acordes'],
      focus: 'codigo',
      code: GUIA,
      task: { goal: 'Reproduce y lee la guía de acordes', check: (_c, x) => /# Grado/.test(x.cells[0].output) },
    },
    {
      title: 'Canción triste: los acordes',
      text: 'Te abrí una celda de Armonía con tu función acorde. Forma los acordes que pide la guía y toca al menos 2 distintos, con play.\nSolo valen acordes de la escala de La menor, ¡como los que te pidió la guía!',
      unlock: { tabs: ['melodia', 'armonia'] },
      cells: [{ group: 'armonia', title: 'Acordes tristes', code: ACORDES_TRISTES }],
      tab: 'armonia',
      focus: 'codigo',
      task: {
        goal: 'Toca al menos 2 acordes distintos de La menor',
        check: (_c, x) => { const a = deGrupo(x, 'armonia')[0]; const ch = a ? a.events.filter((e) => e.pitches.length === 3) : []; return !!a && a.ok && new Set(ch.map((e) => e.pitches.join())).size >= 2 && ch.every((e) => esTriada(e.pitches)) },
      },
    },
    {
      title: 'Canción triste: la melodía',
      text: 'Te falta la melodía, en otra celda. Hay dos caminos. En el primero, escribes arpegio(acorde, duracion), una función que toca las notas del acorde una por una. En el segundo, escribes transponer(melodia, semitonos), que sube o baja una melodía completa.\nUsa solo notas de La menor y que dure lo mismo que tus acordes.',
      cells: [{ group: 'melodia', title: 'Melodía triste', code: MELODIA_TRISTE }],
      tab: 'melodia',
      focus: 'codigo',
      task: {
        goal: 'Melodía con una función propia, notas de La menor y la misma duración que los acordes',
        check: (_c, x) => { const m = deGrupo(x, 'melodia')[1], a = deGrupo(x, 'armonia')[0]; return !!m && !!a && m.ok && tieneDef(m.code) && m.beats > 0 && casi(m.beats, a.beats) && soloEscala(m) },
      },
    },
    {
      title: '¡Terminaste!',
      text: '¡Lo lograste! Hoy construiste tus propias funciones de acordes y escalas, y con ellas compusiste una canción triste.\nPara cerrar, prueba pedirle a la guía una escala mayor: guia_de_acordes(57, "mayor"). ¿Cómo cambia el ánimo?',
    },
  ],
}
