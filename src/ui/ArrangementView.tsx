import { useContext } from 'react'
import { CompasContext } from './compas'
import { cellLength } from '../engine/timeline'
import { GROUP_COLOR, GROUP_LABEL, type Cell } from '../project/types'
import type { CellResult } from './CellView'
import { Stepper } from './Stepper'

const MIN_BARS = 12
const MAX_START = 32
const MAX_REPEAT = 16

interface Props {
  cells: Cell[]
  results: Record<string, CellResult>
  beat: number | null // posición global, solo cuando suena todo el proyecto
  playingId: string | null // celda que suena en solitario
  onChange: (id: string, patch: Partial<Cell>) => void
  onPlay: (id: string) => void
}

export function ArrangementView({ cells, results, beat, playingId, onChange, onPlay }: Props) {
  // largo de cada celda en compases (según su código ya ejecutado; mínimo 1)
  const bpb = useContext(CompasContext)
  const lenBars = (c: Cell) => cellLength({ totalBeats: results[c.id]?.totalBeats ?? 0, bpb }) / bpb
  const endBar = (c: Cell) => c.startBar + c.repeat * lenBars(c) - 1
  const bars = Math.max(MIN_BARS, ...cells.map(endBar))
  const pct = (b: number) => `${(b / bars) * 100}%`
  const lines = `repeating-linear-gradient(90deg,var(--lo) 0,var(--lo) 1px,transparent 1px,transparent ${100 / bars}%)`

  return (
    <div className="panel win arrangement">
      <div>
        <b className="arr-title">Arreglo</b>
        <div className="muted">Cada celda es un clip: elige en qué compás empieza y cuántas veces se repite. Todas las pistas suenan en paralelo.</div>
      </div>

      <div className="arr-row">
        <div className="arr-label" />
        <div className="arr-ruler">
          {Array.from({ length: bars }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
      </div>

      {cells.length === 0 && <div className="empty">No hay celdas. Agrega una desde la vista Celdas.</div>}
      {cells.map((c) => {
        const color = GROUP_COLOR[c.group]
        const len = lenBars(c)
        return (
          <div key={c.id} className="arr-row">
            <div className="arr-label"><span className="swatch" style={{ background: color }} />{c.title}</div>
            <div className="sk arr-lane" style={{ backgroundImage: lines }}>
              {Array.from({ length: c.repeat }, (_, r) => (
                <div key={r} className="arr-clip" style={{ left: pct(c.startBar - 1 + r * len), width: pct(len), background: color }}>
                  {r === 0 ? `${c.title} ×${c.repeat}` : ''}
                </div>
              ))}
              {beat !== null && <div className="arr-playhead" style={{ left: pct(beat / bpb) }} />}
            </div>
          </div>
        )
      })}

      <div className="gb">
        <b>Ajuste de cuándo suena cada celda</b>
        {cells.map((c) => (
          <div key={c.id} className="arr-adjust">
            <span className="arr-name"><span className="swatch" style={{ background: GROUP_COLOR[c.group] }} />{c.title}<span className="muted">{GROUP_LABEL[c.group]}</span></span>
            <button className={`btn ${playingId === c.id ? 'on' : ''}`} onClick={() => onPlay(c.id)}>{playingId === c.id ? 'Detener celda' : 'Reproducir celda'}</button>
            <Stepper label="Empieza en compás" value={c.startBar} min={1} max={MAX_START} onChange={(v) => onChange(c.id, { startBar: v })} labelMinus={`Empezar un compás antes: ${c.title}`} labelPlus={`Empezar un compás después: ${c.title}`} />
            <Stepper label="Repetir ×" value={c.repeat} min={1} max={MAX_REPEAT} onChange={(v) => onChange(c.id, { repeat: v })} labelMinus={`Una repetición menos: ${c.title}`} labelPlus={`Una repetición más: ${c.title}`} />
            <span className="muted arr-end">Termina en compás {endBar(c)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
