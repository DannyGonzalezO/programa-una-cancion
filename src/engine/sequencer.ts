import * as Tone from 'tone'
import type { NoteEvent } from './types'

const midiToName = (m: number) => Tone.Frequency(m, 'midi').toNote()

let synth: Tone.PolySynth | null = null
let raf = 0
let endId: number | null = null
let endAt = 0
let onEndCb: (() => void) | null = null

export interface PlayHandlers {
  onBeat: (beat: number) => void // posición actual en tiempos
  onActive: (events: NoteEvent[]) => void // eventos que suenan ahora
  onEnd: () => void
}

const ticks = (beats: number) => `${Math.round(beats * Tone.getTransport().PPQ)}i`

function scheduleEnd() {
  if (endId !== null || !onEndCb) return
  endId = Tone.getTransport().scheduleOnce(() => { endId = null; onEndCb?.() }, ticks(endAt))
}

/** Activa o desactiva el loop, también mientras suena. */
export function setLoop(on: boolean) {
  const transport = Tone.getTransport()
  transport.loop = on
  if (on) {
    if (endId !== null) { transport.clear(endId); endId = null }
  } else if (onEndCb) {
    scheduleEnd() // al desactivar, termina al final de la vuelta actual
  }
}

export async function play(events: NoteEvent[], totalBeats: number, bpm: number, h: PlayHandlers, loop = false) {
  await Tone.start()
  stop()
  if (totalBeats <= 0) { h.onEnd(); return }
  synth ??= new Tone.PolySynth(Tone.Synth).toDestination()
  const transport = Tone.getTransport()
  transport.bpm.value = bpm
  events.forEach((e) => {
    transport.schedule((time) => {
      synth!.triggerAttackRelease(e.pitches.map(midiToName), e.duration * (60 / bpm), time)
    }, ticks(e.start))
  })
  transport.loopStart = 0
  transport.loopEnd = ticks(totalBeats)
  onEndCb = h.onEnd
  endAt = totalBeats
  setLoop(loop)
  const tick = () => {
    const beat = transport.ticks / transport.PPQ
    h.onBeat(beat)
    h.onActive(events.filter((e) => beat >= e.start && beat < e.start + e.duration))
    raf = requestAnimationFrame(tick)
  }
  transport.start()
  tick()
}

export function stop() {
  cancelAnimationFrame(raf)
  const transport = Tone.getTransport()
  transport.stop()
  transport.cancel()
  transport.loop = false
  endId = null
  onEndCb = null
  synth?.releaseAll()
}

// --- Notas en vivo (piano interactivo) ---
export async function noteOn(midi: number) {
  await Tone.start()
  synth ??= new Tone.PolySynth(Tone.Synth).toDestination()
  synth.triggerAttack(midiToName(midi))
}

export function noteOff(midi: number) {
  synth?.triggerRelease(midiToName(midi))
}
