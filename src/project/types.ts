export type Group = 'melodia' | 'armonia' | 'ritmo'
export type Instrument = 'synth' | 'drums'
/** Timbre de las celdas melódicas (la batería tiene su propio kit). */
export type Sound =
  | 'piano' | 'pianoclasico' | 'synth'
  | 'bajosynth' | 'bajosynth2' | 'bajo' | 'bajopua' | 'bajoslap'
  | 'guitarra' | 'guitarranylon' | 'guitarraelec' | 'guitarramuted' | 'guitarraover' | 'guitarradist'
/** Kit de batería (las celdas de Ritmo): el sintetizado de siempre o baterías con muestras reales. */
export type Kit = 'sintetica' | 'kit_rustico' | 'kit_vivo' | 'kit_potente'
/** Cómo se muestra y se toca el instrumento en el Laboratorio. */
export type Board = 'teclado' | 'guitarra' | 'bajo'

export interface Cell {
  id: string
  title: string
  group: Group
  code: string
  startBar: number // compás de inicio (1 = principio); se edita en la vista Arreglo
  repeat: number // veces que se repite
  octUp: number // octavas extra visibles en el piano roll
  octDown: number
  view: 'editor' | 'lab' // vista de la celda: Editor o Laboratorio
  sound: Sound // timbre (solo Melodía y Armonía)
  kit: Kit // kit de batería (solo Ritmo)
  board: Board // instrumento visible en el Laboratorio
  viz: string // script del visualizador (Python): qué notas se resaltan en el instrumento
  biblioteca?: boolean // «Mis funciones»: presta sus funciones a las otras celdas y no suena en «Reproducir todo»
  oculta?: boolean // suena, pero no se muestra (acordes de fondo de una actividad)
  muted?: boolean // silenciada: no suena en «Reproducir todo»
}

/** Tonalidad elegida en el módulo musical (tónica: 0 = Do … 11 = Si). */
export interface Modulo { tonica: number; tipo: 'mayor' | 'menor' }

export interface Project {
  modulo?: Modulo
  cells: Cell[]
  bpm: number
  beatsPerBar?: number // pulsos por compás (4 = 4/4); sin valor, 4
}

export const GROUPS: Group[] = ['melodia', 'armonia', 'ritmo']
export const GROUP_LABEL: Record<Group, string> = { melodia: 'Melodía', armonia: 'Armonía', ritmo: 'Ritmo' }
export const GROUP_COLOR: Record<Group, string> = { melodia: '#FF6A92', armonia: '#FFB600', ritmo: '#00B76C' }
export const instrumentOf = (g: Group): Instrument => (g === 'ritmo' ? 'drums' : 'synth')
export const INSTRUMENT_LABEL: Record<Instrument, string> = { synth: 'Sintetizador', drums: 'Batería' }

// Batería: número de nota → sonido (los números que usan los estudiantes en play)
export const DRUM_SOUNDS: Record<number, string> = {
  0: 'Bombo', 2: 'Caja', 3: 'Aro de caja', 4: 'Hi-hat', 5: 'Hi-hat ab.', 7: 'Tom medio', 8: 'Tom agudo',
  9: 'Crash', 10: 'Ride', 11: 'Tom grave', 12: 'Splash', 13: 'China',
}
export const DRUM_ROWS = [13, 12, 10, 9, 8, 7, 11, 5, 4, 3, 2, 0] // de arriba hacia abajo en el piano roll

// Colores del visualizador (nombre que ve el estudiante → color de relleno; `dark` para teclas negras)
export const MARK_FILL: Record<string, { light: string; dark: string }> = {
  rosa: { light: '#FF6A92', dark: '#C0446A' },
  amarillo: { light: '#FFB600', dark: '#B07A00' },
  verde: { light: '#00B76C', dark: '#00804C' },
}

export const SOUNDS: Sound[] = [
  'piano', 'pianoclasico', 'synth', 'bajosynth', 'bajosynth2', 'bajo', 'bajopua', 'bajoslap',
  'guitarra', 'guitarranylon', 'guitarraelec', 'guitarramuted', 'guitarraover', 'guitarradist',
]
export const SOUND_LABEL: Record<Sound, string> = {
  piano: 'Piano', pianoclasico: 'Piano clásico', synth: 'Synth',
  bajosynth: 'Bajo synth', bajosynth2: 'Bajo synth 2', bajo: 'Bajo eléctrico', bajopua: 'Bajo con púa', bajoslap: 'Bajo slap',
  guitarra: 'Guitarra acústica (acero)', guitarranylon: 'Guitarra acústica (nylon)', guitarraelec: 'Guitarra eléctrica',
  guitarramuted: 'Guitarra apagada', guitarraover: 'Guitarra overdrive', guitarradist: 'Guitarra distorsión',
}
export const BOARDS: Board[] = ['teclado', 'guitarra', 'bajo']
export const BOARD_LABEL: Record<Board, string> = { teclado: 'Teclado', guitarra: 'Guitarra', bajo: 'Bajo' }
/** Afinación de cada mástil, de la cuerda más grave a la más aguda (notas MIDI). */
export const TUNING: Record<'guitarra' | 'bajo', number[]> = { guitarra: [40, 45, 50, 55, 59, 64], bajo: [28, 33, 38, 43] }
export const FRETS = 12

/** Al elegir un instrumento visible, el sonido pasa al que le corresponde (se puede cambiar después). */
export const boardPatch = (board: Board): Partial<Pick<Cell, 'board' | 'sound'>> =>
  board === 'guitarra' ? { board, sound: 'guitarra' } : board === 'bajo' ? { board, sound: 'bajo' } : { board }

export const KITS: Kit[] = ['sintetica', 'kit_rustico', 'kit_vivo', 'kit_potente']
export const KIT_LABEL: Record<Kit, string> = {
  sintetica: 'Batería sintetizada', kit_rustico: 'Batería rock (Big Rusty)', kit_vivo: 'Batería abierta (Swirly)', kit_potente: 'Batería potente (Unruly)',
}
