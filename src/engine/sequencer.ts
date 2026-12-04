import * as Tone from 'tone'
import type { NoteEvent } from './types'

const midiToName = (m: number) => Tone.Frequency(m, 'midi').toNote()

let synth: Tone.PolySynth | null = null
let raf = 0

export interface PlayHandlers {
  onBeat: (beat: number) => void // posición actual en tiempos
  onActive: (events: NoteEvent[]) => void // eventos que suenan ahora
  onEnd: () => void
}

export async function play(events: NoteEvent[], totalBeats: number, bpm: number, h: PlayHandlers) {
  await Tone.start()
  stop()
  synth ??= new Tone.PolySynth(Tone.Synth).toDestination()
  const transport = Tone.getTransport()
  transport.bpm.value = bpm
  const ticks = (beats: number) => `${Math.round(beats * transport.PPQ)}i`
  events.forEach((e) => {
    transport.schedule((time) => {
      synth!.triggerAttackRelease(e.pitches.map(midiToName), e.duration * (60 / bpm), time)
    }, ticks(e.start))
  })
  transport.schedule(() => h.onEnd(), ticks(totalBeats))
  const tick = () => {
    const beat = (transport.ticks / transport.PPQ)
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
