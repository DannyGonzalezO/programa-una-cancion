import { useCallback, useEffect, useRef, useState } from 'react'
import { noteOff, noteOn } from '../engine/sequencer'
import { FRETS, MARK_FILL, TUNING, type Sound } from '../project/types'

interface Props {
  kind: 'guitarra' | 'bajo'
  sound: Sound
  playing: number[] // notas que suenan en la reproducción
  colorOf?: (pitch: number) => string | null // marca de color del visualizador (por nombre de nota)
  keyboard?: boolean // si responde al teclado del computador (solo un instrumento a la vez)
}

const MARKERS = [3, 5, 7, 9, 12] // trastes con punto de referencia

// Teclado del computador: dos bloques de 4 filas × 5 teclas (por posición física, igual en cualquier idioma).
const LEFT = [
  ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'],
  ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'],
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG'],
  ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB'],
]
const RIGHT = [
  ['Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'],
  ['KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
  ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  ['KeyN', 'KeyM', 'Comma', 'Period', 'Slash'],
]
const SYMBOL: Record<string, string> = { Semicolon: ';', Comma: ',', Period: '.', Slash: '/' }
const charOf = (code: string) => SYMBOL[code] ?? code.replace('Key', '').replace('Digit', '')

/** Teclas de cada cuerda, de la más aguda (arriba) a la más grave.
 *  Bajo: una fila completa (10 teclas) por cuerda. Guitarra: 5 teclas por cuerda; las cuerdas 1–4 a la izquierda y la 5 y 6 a la derecha. */
function keyRows(kind: 'guitarra' | 'bajo'): string[][] {
  if (kind === 'bajo') return LEFT.map((row, r) => [...row, ...RIGHT[r]])
  return [LEFT[0], LEFT[1], LEFT[2], LEFT[3], RIGHT[0], RIGHT[1]]
}

/** Mástil tocable: cada casilla es una nota (se muestra su número). Con el teclado se toca una «posición» del mástil: una ventana de trastes que se puede mover. */
export function Fretboard({ kind, sound, playing, colorOf, keyboard = true }: Props) {
  const strings = TUNING[kind]
  const rowsKeys = keyRows(kind) // índice 0 = cuerda más aguda
  const win = rowsKeys[0].length // trastes que abarca la ventana
  const maxPos = FRETS + 1 - win
  const [pos, setPos] = useState(0)
  const [down, setDown] = useState<Set<string>>(new Set())
  const held = useRef(new Map<string, number>())
  const posRef = useRef(pos)
  posRef.current = pos

  const press = useCallback((key: string, n: number) => {
    if (held.current.has(key)) return
    held.current.set(key, n)
    void noteOn(n, sound)
    setDown(new Set(held.current.keys()))
  }, [sound])
  const release = useCallback((key: string) => {
    const n = held.current.get(key)
    if (n === undefined) return
    held.current.delete(key)
    noteOff(n, sound)
    setDown(new Set(held.current.keys()))
  }, [sound])

  useEffect(() => { setPos((p) => Math.min(p, maxPos)) }, [maxPos]) // al pasar de guitarra a bajo la ventana es más ancha
  const move = (d: number) => setPos((p) => Math.max(0, Math.min(maxPos, p + d)))

  useEffect(() => {
    if (!keyboard) return
    // código de tecla → (cuerda, índice dentro de la ventana)
    const map = new Map<string, { s: number; k: number }>()
    rowsKeys.forEach((row, r) => row.forEach((code, k) => map.set(code, { s: strings.length - 1 - r, k })))
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && ['TEXTAREA', 'INPUT', 'SELECT'].includes(t.tagName)
    const kd = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); move(e.code === 'ArrowLeft' ? -1 : 1); return }
      const hit = map.get(e.code)
      if (!hit || e.repeat) return
      press(e.code, strings[hit.s] + posRef.current + hit.k)
    }
    const ku = (e: KeyboardEvent) => release(e.code)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyboard, kind, press, release, maxPos])

  // cuerda aguda arriba: se dibuja de la última a la primera
  const rows = strings.map((open, i) => ({ open, i })).reverse()

  return (
    <div className="fret-wrap">
      <div className="fret-pos">
        <button className="btn sq" aria-label="Mover la posición hacia el cuerpo (trastes más graves)" disabled={pos === 0} onClick={() => move(-1)}>◀</button>
        <span>Posición del teclado: trastes {pos}–{pos + win - 1}</span>
        <button className="btn sq" aria-label="Mover la posición hacia las clavijas (trastes más agudos)" disabled={pos === maxPos} onClick={() => move(1)}>▶</button>
        {keyboard && <span className="muted">Flechas ◀ ▶ del teclado: mover la posición</span>}
      </div>
      <div className={`fret ${kind}`} role="group" aria-label={`${kind === 'guitarra' ? 'Guitarra' : 'Bajo'} interactivo (clic o teclado del computador)`}>
        <div className="fret-head">
          <span className="fret-name" />
          {Array.from({ length: FRETS + 1 }, (_, f) => (
            <span key={f} className={`fret-no ${MARKERS.includes(f) ? 'mk' : ''}`}>{f === 0 ? 'al aire' : f}</span>
          ))}
        </div>
        {rows.map(({ open, i }, r) => (
          <div key={i} className="fret-row">
            <span className="fret-name">cuerda {strings.length - i}</span>
            {Array.from({ length: FRETS + 1 }, (_, f) => {
              const n = open + f
              const key = `${i}:${f}`
              const c = colorOf?.(n)
              const inWin = f >= pos && f < pos + win
              const code = keyboard && inWin ? rowsKeys[r][f - pos] : null
              const cls = `fcell ${f === 0 ? 'nut' : ''} ${inWin ? 'inwin' : 'out'} ${down.has(key) || (code && down.has(code)) ? 'down' : ''} ${playing.includes(n) ? 'sounding' : ''} ${c ? 'marked' : ''}`
              return (
                <div
                  key={f} className={cls}
                  style={c ? ({ ['--mark' as string]: MARK_FILL[c].light } as React.CSSProperties) : undefined}
                  onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); press(key, n) }}
                  onPointerUp={() => release(key)} onPointerCancel={() => release(key)}
                >
                  <b>{n}</b>
                  {code && <i>{charOf(code)}</i>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
