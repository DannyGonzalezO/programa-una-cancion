import type { Instrument, Kit, Sound } from '../project/types'
import type { NoteEvent } from './types'

/** Una celda lista para sonar: sus eventos más dónde empieza y cuántas veces se repite. */
export interface CellTrack {
  id: string
  instrument: Instrument
  sound: Sound
  kit: Kit
  events: NoteEvent[]
  totalBeats: number
  startBar: number
  repeat: number
  bpb?: number // pulsos por compás (4 si no se indica)
}

const per = (t: { bpb?: number }) => t.bpb ?? 4

/** Largo de la celda en tiempos, redondeado a compases completos (mínimo 1 compás). */
export const cellLength = (t: Pick<CellTrack, 'totalBeats' | 'bpb'>) => Math.max(per(t), Math.ceil(t.totalBeats / per(t)) * per(t))

/** Tiempo (en negras) en que empieza cada repetición de la celda. */
export const trackOffsets = (t: CellTrack) =>
  Array.from({ length: t.repeat }, (_, r) => (t.startBar - 1) * per(t) + r * cellLength(t))

export const projectBeats = (ts: CellTrack[]) =>
  ts.reduce((m, t) => Math.max(m, (t.startBar - 1) * per(t) + t.repeat * cellLength(t)), 0)

/** Posición dentro de la celda para un tiempo global, o null si la celda no suena en ese momento. */
export function localBeat(t: CellTrack, beat: number): number | null {
  const start = (t.startBar - 1) * per(t)
  const len = cellLength(t)
  if (beat < start || beat >= start + len * t.repeat) return null
  return (beat - start) % len
}
