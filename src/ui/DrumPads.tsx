import { marcar } from '../course/pruebas'
import { useCallback, useEffect, useRef, useState } from 'react'
import { drumHit } from '../engine/sequencer'
import { DRUM_SOUNDS, MARK_FILL, type Kit } from '../project/types'

// Disposición de los pads (arriba: platillos; al medio: toms y hi-hat abierto; abajo: bombo, caja y hi-hat) y su tecla del computador.
const PADS: { pitch: number; code: string; char: string }[] = [
  { pitch: 9, code: 'KeyQ', char: 'Q' }, { pitch: 10, code: 'KeyW', char: 'W' }, { pitch: 12, code: 'KeyE', char: 'E' }, { pitch: 13, code: 'KeyR', char: 'R' },
  { pitch: 8, code: 'KeyA', char: 'A' }, { pitch: 7, code: 'KeyS', char: 'S' }, { pitch: 11, code: 'KeyD', char: 'D' }, { pitch: 5, code: 'KeyF', char: 'F' },
  { pitch: 0, code: 'KeyZ', char: 'Z' }, { pitch: 2, code: 'KeyX', char: 'X' }, { pitch: 3, code: 'KeyC', char: 'C' }, { pitch: 4, code: 'KeyV', char: 'V' },
]

interface Props {
  playing: number[] // sonidos que suenan en la reproducción (para resaltarlos)
  colorOf?: (pitch: number) => string | null // marca de color del visualizador
  kit?: Kit // kit con el que suenan los pads
  keyboard?: boolean // si responde al teclado del computador (solo un instrumento a la vez)
}

export function DrumPads({ playing, colorOf, kit = 'kit_rustico', keyboard = true }: Props) {
  const [flash, setFlash] = useState<Set<number>>(new Set())
  const timers = useRef<Record<number, number>>({})

  const hit = useCallback((pitch: number) => {
    marcar('bateria')
    void drumHit(pitch, kit)
    setFlash((s) => new Set(s).add(pitch))
    window.clearTimeout(timers.current[pitch])
    timers.current[pitch] = window.setTimeout(() => setFlash((s) => { const n = new Set(s); n.delete(pitch); return n }), 120)
  }, [kit])

  useEffect(() => {
    if (!keyboard) return
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && ['TEXTAREA', 'INPUT'].includes(t.tagName)
    const kd = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return
      const pad = PADS.find((p) => p.code === e.code)
      if (pad) hit(pad.pitch)
    }
    window.addEventListener('keydown', kd)
    return () => window.removeEventListener('keydown', kd)
  }, [hit, keyboard])

  return (
    <div className="pads" role="group" aria-label="Pads de batería (clic o teclado del computador)">
      {PADS.map((p) => (
        <button
          key={p.pitch}
          className={`pad ${flash.has(p.pitch) ? 'down' : ''} ${playing.includes(p.pitch) ? 'sounding' : ''} ${colorOf?.(p.pitch) ? 'marked' : ''}`}
          style={colorOf?.(p.pitch) ? ({ ['--mark' as string]: MARK_FILL[colorOf(p.pitch)!].light } as React.CSSProperties) : undefined}
          onPointerDown={() => hit(p.pitch)}
        >
          <b>{p.pitch}</b>
          <span className="pad-name">{DRUM_SOUNDS[p.pitch]}</span>
          <i>{p.char}</i>
        </button>
      ))}
    </div>
  )
}
