export type Group = 'melodia' | 'armonia' | 'ritmo'
export type Instrument = 'synth' | 'drums'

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
  viz: string // script del visualizador (Python): qué notas se resaltan en el instrumento
}

export interface Project {
  cells: Cell[]
  bpm: number
}

export const GROUPS: Group[] = ['melodia', 'armonia', 'ritmo']
export const GROUP_LABEL: Record<Group, string> = { melodia: 'Melodía', armonia: 'Armonía', ritmo: 'Ritmo' }
export const GROUP_COLOR: Record<Group, string> = { melodia: '#FF6A92', armonia: '#FFB600', ritmo: '#00B76C' }
export const instrumentOf = (g: Group): Instrument => (g === 'ritmo' ? 'drums' : 'synth')
export const INSTRUMENT_LABEL: Record<Instrument, string> = { synth: 'Sintetizador', drums: 'Batería' }

// Batería: número de nota → sonido (los números que usan los estudiantes en playNote)
export const DRUM_SOUNDS: Record<number, string> = {
  0: 'Bombo', 2: 'Caja', 4: 'Hi-hat', 5: 'Hi-hat ab.', 7: 'Tom', 9: 'Crash',
}
export const DRUM_ROWS = [9, 7, 5, 4, 2, 0] // de arriba hacia abajo en el piano roll

// Colores del visualizador (nombre que ve el estudiante → color de relleno; `dark` para teclas negras)
export const MARK_FILL: Record<string, { light: string; dark: string }> = {
  rosa: { light: '#FF6A92', dark: '#C0446A' },
  amarillo: { light: '#FFB600', dark: '#B07A00' },
  verde: { light: '#00B76C', dark: '#00804C' },
}
