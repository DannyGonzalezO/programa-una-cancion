import { useContext } from 'react'
import { CompasContext } from './compas'
import { DRUM_ROWS, DRUM_SOUNDS, MARK_FILL } from '../project/types'
import type { NoteEvent } from '../engine/types'

const BLACK = [1, 3, 6, 8, 10]

interface Props {
  events: NoteEvent[]
  totalBeats: number
  beat: number | null // posición dentro de la celda (o null si no suena)
  active: NoteEvent[]
  showVars: boolean
  octUp: number
  octDown: number
  drum: boolean
  color: string
  colorOf?: (pitch: number) => string | null // teclas marcadas por el visualizador (Laboratorio)
}

export function PianoRoll({ events, totalBeats, beat, active, showVars, octUp, octDown, drum, color, colorOf }: Props) {
  const bpb = useContext(CompasContext)
  const beats = Math.max(bpb, Math.ceil(totalBeats / bpb) * bpb)
  const bars = beats / bpb
  let rows: number[]
  if (drum) rows = DRUM_ROWS
  else {
    const all = events.flatMap((e) => e.pitches)
    let lo = Math.max(0, (all.length ? Math.min(...all) : 60) - 1 - 12 * octDown)
    let hi = (all.length ? Math.max(...all) : 72) + 1 + 12 * octUp
    if (hi - lo < 12) hi = lo + 12 // como mínimo se ve una octava, con una fila libre bajo la nota más grave (así se ve que hay espacio hacia abajo)
    rows = []
    for (let p = hi; p >= lo; p--) rows.push(p)
  }
  const rowH = rows.length > 30 ? 8 : rows.length > 12 ? 11 : 20
  const pct = (b: number) => `${(b / beats) * 100}%`

  const grid = [
    `repeating-linear-gradient(90deg,var(--bar) 0,var(--bar) 2px,transparent 2px,transparent ${100 / bars}%)`,
    `repeating-linear-gradient(90deg,var(--beat) 0,var(--beat) 1px,transparent 1px,transparent ${100 / beats}%)`,
    `repeating-linear-gradient(90deg,var(--half) 0,var(--half) 1px,transparent 1px,transparent ${50 / beats}%)`,
  ].join(',')

  return (
    <div className="roll" style={{ ['--kw' as string]: drum ? '64px' : '40px' }}>
      <div className="roll-ruler">
        <div className="roll-keycol" />
        <div className="roll-ruler-cells">
          {Array.from({ length: beats }, (_, i) => (
            <div key={i} className={i % bpb === 0 ? 'bar' : ''}>{`${Math.floor(i / bpb) + 1}.${(i % bpb) + 1}`}</div>
          ))}
        </div>
      </div>
      <div className="roll-body" style={{ height: rows.length * rowH }}>
        {rows.map((p) => {
          const black = !drum && BLACK.includes(p % 12)
          const mark = colorOf?.(p)
          const keyStyle: React.CSSProperties = { fontSize: rowH < 10 ? 7 : 9 }
          if (mark) { keyStyle.background = MARK_FILL[mark][black ? 'dark' : 'light']; keyStyle.color = black ? '#FFFFFF' : '#282733' }
          return (
            <div key={p} className="roll-row">
              <div className={`roll-key ${drum ? 'drum' : black ? 'black' : 'white'}`} style={keyStyle}>
                {drum ? DRUM_SOUNDS[p] : p}
              </div>
              <div className={`roll-cell ${black ? 'dark' : ''}`} />
            </div>
          )
        })}
        <div className="roll-grid" style={{ backgroundImage: grid }} />
        <div className="roll-notes">
          {events.flatMap((e, i) =>
            e.pitches.map((p, k) => {
              const ri = rows.indexOf(p)
              if (ri < 0) return null
              return (
                <div
                  key={`${i}-${k}`}
                  className={`roll-note ${active.includes(e) ? 'on' : ''}`}
                  style={{ left: pct(e.start), width: pct(e.duration), top: `${(ri / rows.length) * 100}%`, height: `${100 / rows.length}%`, background: active.includes(e) ? undefined : color }}
                >
                  {showVars && k === 0 ? e.name : ''}
                </div>
              )
            }),
          )}
        </div>
        {beat !== null && <div className="roll-playhead" style={{ left: `calc(var(--kw) + (100% - var(--kw)) * ${beat / beats})` }} />}
      </div>
    </div>
  )
}
