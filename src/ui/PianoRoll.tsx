import { useContext, useEffect, useLayoutEffect, useRef } from 'react'
import { CompasContext } from './compas'
import { DRUM_ROWS, DRUM_SOUNDS, MARK_FILL } from '../project/types'
import type { NoteEvent } from '../engine/types'

const BLACK = [1, 3, 6, 8, 10]
const MIN_TIEMPO = 26 // ancho mínimo de cada tiempo (px): si la canción no cabe, el roll se desplaza hacia el lado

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
  const rowH = rows.length > 12 ? 13 : 20
  const pct = (b: number) => `${(b / beats) * 100}%`

  // El roll se desplaza por dentro: las teclas y los tiempos quedan siempre a la vista, y sigue a lo que suena.
  const caja = useRef<HTMLDivElement>(null)
  const kw = drum ? 64 : 40
  const filaAntes = useRef<number | null>(null) // primera fila de la vez anterior
  useLayoutEffect(() => {
    const c = caja.current
    if (!c) return
    if (filaAntes.current !== null) c.scrollTop += (rows[0] - filaAntes.current) * rowH // si se agregan filas arriba, no salta la vista
    else if (events.length) {
      const ri = rows.indexOf(events[0].pitches[0])
      c.scrollTop = ri * rowH - c.clientHeight / 2
    }
    if (events.length) filaAntes.current = rows[0]
  }, [rows[0], rowH, events.length > 0])
  useEffect(() => {
    const c = caja.current
    if (!c || beat === null) return
    const x = (c.scrollWidth - kw) * (beat / beats)
    const visible = c.clientWidth - kw
    if (c.scrollWidth > c.clientWidth && (x < c.scrollLeft || x > c.scrollLeft + visible - 12)) c.scrollLeft = x - 12
  }, [beat])
  useEffect(() => {
    const c = caja.current
    const suenan = active.flatMap((e) => e.pitches).map((p) => rows.indexOf(p)).filter((i) => i >= 0)
    if (!c || !suenan.length || c.scrollHeight <= c.clientHeight) return
    const y1 = Math.min(...suenan) * rowH, y2 = (Math.max(...suenan) + 1) * rowH, alto = c.clientHeight - 20
    if (y1 < c.scrollTop || y2 > c.scrollTop + alto) c.scrollTop = (y1 + y2) / 2 - alto / 2
  }, [active])

  const grid = [
    `repeating-linear-gradient(90deg,var(--bar) 0,var(--bar) 2px,transparent 2px,transparent ${100 / bars}%)`,
    `repeating-linear-gradient(90deg,var(--beat) 0,var(--beat) 1px,transparent 1px,transparent ${100 / beats}%)`,
    `repeating-linear-gradient(90deg,var(--half) 0,var(--half) 1px,transparent 1px,transparent ${50 / beats}%)`,
  ].join(',')

  return (
    <div className="roll" ref={caja} style={{ ['--kw' as string]: `${kw}px` }}>
      <div className="roll-dentro" style={{ minWidth: kw + beats * MIN_TIEMPO }}>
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
          const keyStyle: React.CSSProperties = { fontSize: 9 }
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
    </div>
  )
}
