import type { NoteEvent } from '../engine/types'

const NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
const BLACK = [1, 3, 6, 8, 10]

interface Props {
  events: NoteEvent[]
  totalBeats: number
  beat: number | null
  active: NoteEvent[]
  showVars: boolean
  octUp: number
  octDown: number
}

export function PianoRoll({ events, totalBeats, beat, active, showVars, octUp, octDown }: Props) {
  const beats = Math.max(4, Math.ceil(totalBeats / 4) * 4)
  const bars = beats / 4
  const all = events.flatMap((e) => e.pitches)
  const lo = (all.length ? Math.min(...all) : 60) - 1 - 12 * octDown
  const hi = (all.length ? Math.max(...all) : 72) + 1 + 12 * octUp
  const rows: number[] = []
  for (let p = hi; p >= lo; p--) rows.push(p)
  const rowH = rows.length > 30 ? 8 : rows.length > 12 ? 11 : 20
  const pct = (b: number) => `${(b / beats) * 100}%`

  const grid = [
    `repeating-linear-gradient(90deg,var(--bar) 0,var(--bar) 2px,transparent 2px,transparent ${100 / bars}%)`,
    `repeating-linear-gradient(90deg,var(--beat) 0,var(--beat) 1px,transparent 1px,transparent ${100 / beats}%)`,
    `repeating-linear-gradient(90deg,var(--half) 0,var(--half) 1px,transparent 1px,transparent ${50 / beats}%)`,
  ].join(',')

  return (
    <div className="roll">
      <div className="roll-ruler">
        <div className="roll-keycol" />
        <div className="roll-ruler-cells">
          {Array.from({ length: beats }, (_, i) => (
            <div key={i} className={i % 4 === 0 ? 'bar' : ''}>{`${Math.floor(i / 4) + 1}.${(i % 4) + 1}`}</div>
          ))}
        </div>
      </div>
      <div className="roll-body" style={{ height: rows.length * rowH }}>
        {rows.map((p) => (
          <div key={p} className="roll-row">
            <div className={`roll-key ${BLACK.includes(p % 12) ? 'black' : 'white'}`} style={{ fontSize: rowH < 10 ? 7 : 9 }}>
              {NAMES[p % 12]}{Math.floor(p / 12) - 1}
            </div>
            <div className={`roll-cell ${BLACK.includes(p % 12) ? 'dark' : ''}`} />
          </div>
        ))}
        <div className="roll-grid" style={{ backgroundImage: grid }} />
        <div className="roll-notes">
          {events.flatMap((e, i) =>
            e.pitches.map((p, k) => (
              <div
                key={`${i}-${k}`}
                className={`roll-note ${active.includes(e) ? 'on' : ''}`}
                style={{ left: pct(e.start), width: pct(e.duration), top: `${((hi - p) / rows.length) * 100}%`, height: `${100 / rows.length}%` }}
              >
                {showVars && k === 0 ? e.name : ''}
              </div>
            )),
          )}
        </div>
        {beat !== null && <div className="roll-playhead" style={{ left: `calc(40px + (100% - 40px) * ${beat / beats})` }} />}
      </div>
    </div>
  )
}
