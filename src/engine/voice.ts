import * as Tone from 'tone'

// «Voz» del robot: pitidos graves, metálicos y distorsionados, como un robot electrónico de videojuego antiguo.
const SCALE = [38, 41, 43, 45, 48, 50, 53] // graves (D2–F3), pentatónica menor con notas de paso
let synth: Tone.FMSynth | null = null
let last = 0

function get() {
  if (!synth) {
    const filter = new Tone.Filter(1900, 'lowpass').toDestination()
    const dist = new Tone.Distortion(0.85).connect(filter)
    synth = new Tone.FMSynth({
      harmonicity: 1.5, // relación no entera entre portadora y modulador: timbre metálico
      modulationIndex: 9,
      oscillator: { type: 'square' },
      modulation: { type: 'square' },
      envelope: { attack: 0.002, decay: 0.07, sustain: 0.1, release: 0.03 },
      modulationEnvelope: { attack: 0.002, decay: 0.05, sustain: 0.3, release: 0.03 },
      volume: -20,
    }).connect(dist)
  }
  return synth
}

/** Un pitido; se ignora si el audio aún no está activo o si llega demasiado pronto tras el anterior. */
export function blip() {
  if (Tone.getContext().state !== 'running') return
  const t = Tone.immediate()
  if (t - last < 0.035) return
  last = t
  const note = SCALE[Math.floor(Math.random() * SCALE.length)]
  get().triggerAttackRelease(Tone.Frequency(note, 'midi').toFrequency(), 0.06, t)
}
