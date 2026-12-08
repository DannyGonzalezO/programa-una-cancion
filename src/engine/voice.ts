import * as Tone from 'tone'

// «Voz» del robot: pitidos cortos de onda cuadrada, como los personajes de los videojuegos antiguos.
const SCALE = [57, 60, 62, 64, 67, 69, 72] // pentatónica menor con un par de notas de paso
let synth: Tone.Synth | null = null
let last = 0

function get() {
  if (!synth) {
    const filter = new Tone.Filter(2600, 'lowpass').toDestination()
    synth = new Tone.Synth({
      oscillator: { type: 'square' },
      envelope: { attack: 0.002, decay: 0.06, sustain: 0, release: 0.02 },
      volume: -24,
    }).connect(filter)
  }
  return synth
}

/** Un pitido; se ignora si el audio aún no está activo o si llega demasiado pronto tras el anterior. */
export function blip() {
  if (Tone.getContext().state !== 'running') return
  const t = Tone.immediate()
  if (t - last < 0.045) return
  last = t
  const note = SCALE[Math.floor(Math.random() * SCALE.length)]
  get().triggerAttackRelease(Tone.Frequency(note, 'midi').toFrequency(), 0.05, t)
}
