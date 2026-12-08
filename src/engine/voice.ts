import * as Tone from 'tone'

// «Voz» del robot: un pitido por sílaba (cada ~3 letras), una sílaba sintética con barrido de filtro («wah»),
// caída rápida de tono y distorsión, en la línea de los robots de videojuegos como Mettaton.
const SCALE = [47, 50, 52, 54, 57, 59, 62] // graves-medios, Si2–Re4, escala menor con notas de paso
let synth: Tone.MonoSynth | null = null
let last = 0

function get() {
  if (!synth) {
    const out = new Tone.Filter(3200, 'lowpass').toDestination()
    const dist = new Tone.Distortion(0.55).connect(out)
    synth = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.004, decay: 0.09, sustain: 0.35, release: 0.04 },
      filter: { type: 'lowpass', Q: 5 },
      filterEnvelope: { attack: 0.004, decay: 0.11, sustain: 0.2, release: 0.04, baseFrequency: 450, octaves: 3 },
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
  s.triggerAttackRelease(f, 0.085, t)
  s.frequency.setValueAtTime(f * 1.06, t) // empieza un poco arriba y cae: da el aire «hablado»
  s.frequency.exponentialRampToValueAtTime(f * 0.88, t + 0.09)
}
