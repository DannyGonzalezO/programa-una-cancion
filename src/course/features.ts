import { SOUNDS, type Group, type Sound } from '../project/types'

/** Partes de la interfaz que el curso va desbloqueando. En Modo Libre está todo disponible. */
export interface Features {
  loop: boolean // botón Loop
  tempo: boolean // control de tempo
  compas: boolean // selector de compás (2/4, 3/4, 4/4…)
  views: boolean // Celdas / Arreglo
  settings: boolean // Configuración
  addCell: boolean // «+ Agregar celda»
  deleteCell: boolean // × de la celda
  editTitle: boolean // el nombre de la celda se puede cambiar
  cellPlay: boolean // «Reproducir celda» dentro de la celda
  labMode: boolean // pestañas Editor / Laboratorio
  octaves: boolean // octavas arriba / abajo
  sound: boolean // elegir el sonido (celda e instrumento virtual)
  board: boolean // elegir teclado / guitarra / bajo
  editor: boolean // la celda de código
  roll: boolean // el piano roll
  instrument: boolean // el instrumento virtual de abajo
  mute: boolean // botón Silenciar en cada celda
  lineCount: boolean // contador de líneas de código bajo la celda
  guiaNotas: boolean // lupa con la guía de nombres de notas y sus números
  sounds: Sound[] // sonidos que se pueden elegir
  tabs: Group[] // pestañas visibles
}

export const FULL: Features = {
  loop: true, tempo: true, compas: true, views: true, settings: true, addCell: true, deleteCell: true, editTitle: true,
  cellPlay: true, labMode: true, octaves: true, sound: true, board: true, editor: true, roll: true, instrument: true, mute: true, lineCount: true, guiaNotas: true, sounds: [...SOUNDS], tabs: ['melodia', 'armonia', 'ritmo'],
}

/** Punto de partida de una clase: solo Reproducir todo, Detener, el nombre de la actividad y la pestaña Melodía; el resto lo va mostrando el robot. */
export const MINIMO: Features = {
  loop: false, tempo: false, compas: false, views: false, settings: true, addCell: false, deleteCell: false, editTitle: false,
  cellPlay: false, labMode: false, octaves: false, sound: false, board: false, editor: false, roll: false, instrument: false, mute: false, lineCount: false, guiaNotas: false, sounds: ['piano', 'pianoclasico', 'synth'], tabs: ['melodia'],
}

/** Nombre de cada parte, para avisar «se desbloqueó…» en el cuadro del robot. */
export const FEATURE_LABEL: Partial<Record<keyof Omit<Features, 'tabs' | 'sounds'>, string>> = {
  loop: 'el botón Loop', tempo: 'el control de tempo', compas: 'el selector de compás', views: 'la vista Arreglo', settings: 'Configuración', addCell: 'agregar celdas',
  deleteCell: 'eliminar celdas', editTitle: 'cambiar el nombre de la celda', cellPlay: 'Reproducir celda', labMode: 'el Laboratorio',
  octaves: 'las octavas', sound: 'elegir el sonido', board: 'elegir el instrumento (teclado, guitarra, bajo)', mute: 'silenciar celdas', lineCount: 'el contador de líneas', guiaNotas: 'la guía de notas (la lupa)',
}
