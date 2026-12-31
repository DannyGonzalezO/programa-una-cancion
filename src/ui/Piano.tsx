import { marcar } from '../course/pruebas'
import { useCallback, useEffect, useRef, useState } from 'react'
import { noteOff, noteOn } from '../engine/sequencer'
import { MARK_FILL, type Sound } from '../project/types'

const FIRST0 = 60 // Do central
const SPAN = 23 // dos octavas completas
const MAX_SHIFT = 3 // octavas que se puede mover hacia cada lado
const WHITE_PCS = [0, 2, 4, 5, 7, 9, 11]

// Teclado del computador → nota MIDI (por posición física, independiente del idioma del teclado).
const KEYMAP: Record<string, number> = {
  KeyZ: 60, KeyS: 61, KeyX: 62, KeyD: 63, KeyC: 64, KeyV: 65, KeyG: 66, KeyB: 67, KeyH: 68, KeyN: 69, KeyJ: 70, KeyM: 71,
  KeyQ: 72, Digit2: 73, KeyW: 74, Digit3: 75, KeyE: 76, KeyR: 77, Digit5: 78, KeyT: 79, Digit6: 80, KeyY: 81, Digit7: 82, KeyU: 83,
}
const CHAR_OF = Object.fromEntries(Object.entries(KEYMAP).map(([code, n]) => [n, code.replace('Key', '').replace('Digit', '')]))

interface Props {
  playing: number[] // notas que suenan en la reproducción (para resaltarlas)
  colorOf?: (pitch: number) => string | null // marca de color del visualizador
  sound?: Sound // timbre con el que suena
  keyboard?: boolean // si responde al teclado del computador (solo un instrumento a la vez)
}

export function Piano({ playing, colorOf, sound = 'piano', keyboard = true }: Props) {
  const [down, setDown] = useState<Set<number>>(new Set())
  const [shift, setShift] = useState(0) // octavas respecto del Do central
  const FIRST = FIRST0 + 12 * shift
  const LAST = FIRST + SPAN
  const heldKeys = useRef<Map<string, number>>(new Map()) // tecla física → nota que inició (para soltar bien aunque cambie la octava)
  const held = useRef<Set<number>>(new Set())

  const press = useCallback((n: number) => {
    if (held.current.has(n)) return
    held.current.add(n)
    marcar('piano')
    void noteOn(n, sound)
    setDown(new Set(held.current))
  }, [sound])
  const release = useCallback((n: number) => {
    if (!held.current.has(n)) return
    held.current.delete(n)
    noteOff(n, sound)
    setDown(new Set(held.current))
  }, [sound])

  const move = useCallback((d: number) => {
    for (const n of [...held.current]) release(n) // no dejar notas colgadas al cambiar de octava
    setShift((s) => Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, s + d)))
  }, [release])

  useEffect(() => {
    if (!keyboard) return
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && ['TEXTAREA', 'INPUT'].includes(t.tagName)
    const kd = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { e.preventDefault(); move(e.code === 'ArrowUp' ? 1 : -1); return }
      const base = KEYMAP[e.code]
      if (base === undefined) return
      const n = base + 12 * shift
      heldKeys.current.set(e.code, n)
      press(n)
    }
    const ku = (e: KeyboardEvent) => {
      const n = heldKeys.current.get(e.code)
      if (n === undefined) return
      heldKeys.current.delete(e.code)
      release(n)
    }
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku) }
  }, [press, release, keyboard, shift, move])

  const whites: number[] = []
  for (let n = FIRST; n <= LAST; n++) if (WHITE_PCS.includes(n % 12)) whites.push(n)
  const w = 100 / whites.length
  const idx = (n: number) => whites.indexOf(n)

  const keyProps = (n: number) => ({
    onPointerDown: (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); press(n) },
    onPointerUp: () => release(n),
    onPointerCancel: () => release(n),
  })

  const cls = (n: number) => `pkey ${down.has(n) ? 'down' : ''} ${playing.includes(n) ? 'sounding' : ''} ${colorOf?.(n) ? 'marked' : ''}`
  const mark = (n: number, black: boolean) => {
    const c = colorOf?.(n)
    return c ? ({ ['--mark' as string]: MARK_FILL[c][black ? 'dark' : 'light'] } as React.CSSProperties) : {}
  }
  const label = (n: number) => (
    <span className="plabel"><b>{n}</b>{CHAR_OF[n - 12 * shift] ? <i>{CHAR_OF[n - 12 * shift]}</i> : null}</span>
  )

  return (
    <>
    <div className="piano-oct" role="group" aria-label="Octava del piano">
      <button className="btn small" aria-label="Bajar una octava" disabled={shift <= -MAX_SHIFT} onClick={() => move(-1)}>◀ Octava</button>
      <span aria-live="polite">Notas {FIRST} a {LAST} (flechas ↑ ↓){shift !== 0 ? ` (${shift > 0 ? '+' : ''}${shift})` : ''}</span>
      <button className="btn small" aria-label="Subir una octava" disabled={shift >= MAX_SHIFT} onClick={() => move(1)}>Octava ▶</button>
    </div>
    <div className="piano" role="group" aria-label="Piano interactivo (clic o teclado del computador)">
      {whites.map((n) => (
        <div key={n} className={`${cls(n)} white`} style={{ left: `${idx(n) * w}%`, width: `${w}%`, ...mark(n, false) }} {...keyProps(n)}>{label(n)}</div>
      ))}
      {Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i)
        .filter((n) => !WHITE_PCS.includes(n % 12))
        .map((n) => (
          <div key={n} className={`${cls(n)} black`} style={{ left: `${(idx(n - 1) + 1) * w - w * 0.3}%`, width: `${w * 0.6}%`, ...mark(n, true) }} {...keyProps(n)}>{label(n)}</div>
        ))}
    </div>
    </>
  )
}
