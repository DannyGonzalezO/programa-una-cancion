import { useCallback, useRef, useState } from 'react'
import { noteOff, noteOn } from '../engine/sequencer'
import { FRETS, MARK_FILL, TUNING, type Sound } from '../project/types'

interface Props {
  kind: 'guitarra' | 'bajo'
  sound: Sound
  playing: number[] // notas que suenan en la reproducción
  colorOf?: (pitch: number) => string | null // marca de color del visualizador (por nombre de nota)
}

const MARKERS = [3, 5, 7, 9, 12] // trastes con punto de referencia

/** Mástil tocable: cada casilla es una nota (se muestra su número). Cuerdas graves abajo, como se ve una guitarra de frente. */
export function Fretboard({ kind, sound, playing, colorOf }: Props) {
  const strings = TUNING[kind]
  const [down, setDown] = useState<Set<string>>(new Set())
  const held = useRef(new Map<string, number>())

  const press = useCallback((key: string, n: number) => {
    if (held.current.has(key)) return
    held.current.set(key, n)
    setDown(new Set(held.current.keys()))
    void noteOn(n, sound)
  }, [sound])
  const release = useCallback((key: string) => {
    const n = held.current.get(key)
    if (n === undefined) return
    held.current.delete(key)
    setDown(new Set(held.current.keys()))
    noteOff(n, sound)
  }, [sound])

  // cuerda aguda arriba: se dibuja de la última a la primera
  const rows = strings.map((open, i) => ({ open, i })).reverse()

  return (
    <div className={`fret ${kind}`} role="group" aria-label={`${kind === 'guitarra' ? 'Guitarra' : 'Bajo'} interactivo (clic)`}>
      <div className="fret-head">
        <span className="fret-name" />
        {Array.from({ length: FRETS + 1 }, (_, f) => (
          <span key={f} className={`fret-no ${MARKERS.includes(f) ? 'mk' : ''}`}>{f === 0 ? 'al aire' : f}</span>
        ))}
      </div>
      {rows.map(({ open, i }) => (
        <div key={i} className="fret-row">
          <span className="fret-name">cuerda {strings.length - i}</span>
          {Array.from({ length: FRETS + 1 }, (_, f) => {
            const n = open + f
            const key = `${i}:${f}`
            const c = colorOf?.(n)
            const cls = `fcell ${f === 0 ? 'nut' : ''} ${down.has(key) ? 'down' : ''} ${playing.includes(n) ? 'sounding' : ''} ${c ? 'marked' : ''}`
            return (
              <div
                key={f} className={cls}
                style={c ? ({ ['--mark' as string]: MARK_FILL[c].light } as React.CSSProperties) : undefined}
                onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); press(key, n) }}
                onPointerUp={() => release(key)} onPointerCancel={() => release(key)}
              >
                <b>{n}</b>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
