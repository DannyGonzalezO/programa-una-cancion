import * as Tone from 'tone'

// «Voz» del robot: una sílaba por cada ~3 letras. Cada sílaba es una nota cuadrada con barrido de filtro («wah»),
// caída de tono y distorsión fuerte. Ajustes diseñados en el editor de la voz del robot.
const ROOT = 47 // Si2
const SCALE = [ROOT, ROOT + 7] // «quinta»: el robot alterna entre dos notas
const DETUNE_CENTS = 29 // desafinación al azar de cada sílaba
const DUR = 0.118
const GLIDE = { from: 1 - 0.34, to: 1 - 0.1, time: 0.054 } // la nota empieza 34 % más grave y sube hasta 10 % bajo la nota

let synth: Tone.MonoSynth | null = null
let last = 0

function get() {
  if (!synth) {
    const out = new Tone.Filter(5050, 'lowpass').toDestination()
    const dist = new Tone.Distortion(0.8).connect(out)
    synth = new Tone.MonoSynth({
      oscillator: { type: 'square' },
      envelope: { attack: 0.009, decay: 0.09, sustain: 0.17, release: 0.105 },
      filter: { type: 'lowpass', Q: 5 },
      filterEnvelope: { attack: 0.004, decay: 0.11, sustain: 0.2, release: 0.04, baseFrequency: 1140, octaves: 2.5 },
      volume: -18,
    }).connect(dist)
  }
  return synth
}

/** Una sílaba; se ignora si el audio aún no está activo o si llega demasiado pronto tras la anterior. */
export function blip() {
  if (Tone.getContext().state !== 'running') return
  const t = Tone.immediate()
  if (t - last < 0.06) return
  last = t
  const s = get()
  const f = Tone.Frequency(SCALE[Math.floor(Math.random() * SCALE.length)], 'midi').toFrequency()
  s.detune.value = (Math.random() * 2 - 1) * DETUNE_CENTS
  s.triggerAttackRelease(f, DUR, t)
  s.frequency.setValueAtTime(f * GLIDE.from, t)
  s.frequency.exponentialRampToValueAtTime(f * GLIDE.to, t + GLIDE.time)
}
