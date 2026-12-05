import * as Tone from 'tone'
import { projectBeats, trackOffsets, type CellTrack } from './timeline'
import type { NoteEvent } from './types'
import type { Sound } from '../project/types'
import type { RecNote } from './transcribe'

const midiToName = (m: number) => Tone.Frequency(m, 'midi').toNote()
const transport = () => Tone.getTransport()
const ticks = (beats: number) => `${Math.round(beats * transport().PPQ)}i`
const secs = (beats: number) => beats * (60 / transport().bpm.value)

// --- Instrumentos ---
/** Lo mínimo que se le pide a un instrumento (lo cumplen los sintetizadores y las muestras). */
interface Voice {
  triggerAttack(note: string | string[], time?: number): void
  triggerRelease(note: string | string[], time?: number): void
  triggerAttackRelease(note: string | string[], duration: number, time?: number): void
  releaseAll(): void
}
const synths: Partial<Record<Sound, Voice>> = {}

// Instrumentos con muestras reales (public/samples/<sonido>/): nota → archivo
const SAMPLES: Partial<Record<Sound, Record<string, string>>> = {"bajo": {"C#1": "Cs1.mp3", "G1": "G1.mp3", "C#2": "Cs2.mp3", "G2": "G2.mp3", "C#3": "Cs3.mp3", "G3": "G3.mp3", "C#4": "Cs4.mp3", "G4": "G4.mp3", "C#5": "Cs5.mp3"}, "guitarra": {"D2": "D2.mp3", "E2": "E2.mp3", "F#2": "Fs2.mp3", "G#2": "Gs2.mp3", "A#2": "As2.mp3", "C3": "C3.mp3", "D3": "D3.mp3", "E3": "E3.mp3", "F#3": "Fs3.mp3", "G#3": "Gs3.mp3", "A#3": "As3.mp3", "C4": "C4.mp3", "D4": "D4.mp3", "E4": "E4.mp3", "F#4": "Fs4.mp3", "G#4": "Gs4.mp3", "A#4": "As4.mp3", "C5": "C5.mp3", "D5": "D5.mp3"}, "guitarraelec": {"C#2": "Cs2.mp3", "E2": "E2.mp3", "F#2": "Fs2.mp3", "A2": "A2.mp3", "C3": "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3", "A3": "A3.mp3", "C4": "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3", "A4": "A4.mp3", "C5": "C5.mp3", "D#5": "Ds5.mp3", "F#5": "Fs5.mp3", "A5": "A5.mp3", "C6": "C6.mp3"}}
const sampleBase = (sound: Sound) => `${import.meta.env.BASE_URL}samples/${sound}/`

/** Usa las muestras cuando ya cargaron; mientras tanto (o si fallan) suena el sintetizador de respaldo. */
function sampled(sound: Sound, fallback: Tone.PolySynth, volume: number): Voice {
  let ready = false
  const sampler = new Tone.Sampler({ urls: SAMPLES[sound]!, baseUrl: sampleBase(sound), release: 0.8, onload: () => { ready = true }, onerror: () => { ready = false } }).toDestination()
  sampler.volume.value = volume
  const pick = (): Voice => (ready ? sampler : fallback)
  return {
    triggerAttack: (n, t) => pick().triggerAttack(n, t),
    triggerRelease: (n, t) => { fallback.triggerRelease(n, t); if (ready) sampler.triggerRelease(n, t) }, // por si empezó con el respaldo
    triggerAttackRelease: (n, d, t) => pick().triggerAttackRelease(n, d, t),
    releaseAll: () => { fallback.releaseAll(); if (ready) sampler.releaseAll() },
  }
}

/** Empieza a descargar las muestras de un sonido (para que estén listas al tocar). */
export function preloadSound(sound: Sound) {
  if (SAMPLES[sound]) getSynth(sound)
}
let kit: ((pitch: number, time: number) => void) | null = null

/** Un instrumento por timbre; los de bajo y guitarra pasan por un filtro para sonar más redondos. */
function getSynth(sound: Sound = 'piano'): Voice {
  const have = synths[sound]
  if (have) return have
  const filtered = (voice: typeof Tone.Synth | typeof Tone.FMSynth, options: object, cutoff: number, volume: number) => {
    const ps = new Tone.PolySynth(voice as typeof Tone.Synth, options)
    ps.volume.value = volume
    ps.chain(new Tone.Filter(cutoff, 'lowpass'), Tone.getDestination())
    return ps
  }
  let ps: Voice
  switch (sound) {
    case 'synth':
      ps = filtered(Tone.Synth, { oscillator: { type: 'fatsawtooth', count: 2, spread: 18 }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.35 } }, 3200, -12)
      break
    case 'bajosynth':
      ps = filtered(Tone.Synth, { oscillator: { type: 'square' }, envelope: { attack: 0.005, decay: 0.25, sustain: 0.5, release: 0.15 } }, 700, -8)
      break
    case 'bajo':
      ps = sampled('bajo', filtered(Tone.FMSynth, { harmonicity: 1, modulationIndex: 1.5, envelope: { attack: 0.005, decay: 0.5, sustain: 0.35, release: 0.25 }, modulation: { type: 'sine' }, modulationEnvelope: { attack: 0.005, decay: 0.3, sustain: 0.1, release: 0.2 } }, 1400, -4), 0)
      break
    case 'guitarra':
    case 'guitarraelec':
      ps = sampled(sound, filtered(Tone.FMSynth, { harmonicity: 2.01, modulationIndex: 6, envelope: { attack: 0.002, decay: 0.9, sustain: 0.05, release: 0.5 }, modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 } }, 3800, -10), 0)
      break
    default:
      ps = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle8' }, envelope: { attack: 0.005, decay: 0.3, sustain: 0.25, release: 0.8 } }).toDestination()
  }
  return (synths[sound] = ps)
}

function getKit() {
  if (kit) return kit
  const kick = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 5, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.1 } }).toDestination()
  kick.volume.value = -4
  const tom = new Tone.MembraneSynth({ pitchDecay: 0.06, octaves: 3, envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.1 } }).toDestination()
  tom.volume.value = -6
  const snare = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.16, sustain: 0 } }).toDestination()
  snare.volume.value = -12
  const metal = (decay: number, vol: number, res: number) => {
    const m = new Tone.MetalSynth({ envelope: { attack: 0.001, decay, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: res, octaves: 1.5 }).toDestination()
    m.frequency.value = 250
    m.volume.value = vol
    return m
  }
  const hat = metal(0.05, -26, 5000)
  const openHat = metal(0.3, -26, 5000)
  const crash = metal(1.2, -24, 3000)
  kit = (pitch, time) => {
    if (pitch === 0) kick.triggerAttackRelease('C1', 0.2, time)
    else if (pitch === 2) snare.triggerAttackRelease(0.1, time)
    else if (pitch === 4) hat.triggerAttackRelease(0.05, time)
    else if (pitch === 5) openHat.triggerAttackRelease(0.3, time)
    else if (pitch === 7) tom.triggerAttackRelease('G2', 0.25, time)
    else if (pitch === 9) crash.triggerAttackRelease(1, time)
  }
  return kit
}

// --- Reproducción ---
export interface PlayHandlers {
  onBeat: (beat: number) => void // posición global en tiempos
  onActive: (byCell: Record<string, NoteEvent[]>) => void // eventos que suenan ahora, por celda
  onEnd: () => void
}

interface Occurrence { cellId: string; ev: NoteEvent; abs: number }

let raf = 0
let endId: number | null = null
let endAt = 0
let onEndCb: (() => void) | null = null
let occs: Occurrence[] = []

function scheduleEnd() {
  if (endId !== null || !onEndCb) return
  endId = transport().scheduleOnce(() => { endId = null; onEndCb?.() }, ticks(endAt))
}

/** Programa (o reprograma) todas las celdas; conserva la posición actual y el loop. */
function schedule(tracks: CellTrack[]) {
  const tr = transport()
  tr.cancel(0)
  endId = null
  occs = []
  for (const t of tracks) {
    const drums = t.instrument === 'drums'
    const sound = t.sound
    for (const off of trackOffsets(t)) {
      for (const e of t.events) {
        occs.push({ cellId: t.id, ev: e, abs: off + e.start })
        tr.schedule((time) => {
          if (drums) e.pitches.forEach((p) => getKit()(p, time))
          else getSynth(sound).triggerAttackRelease(e.pitches.map(midiToName), secs(e.duration), time)
        }, ticks(off + e.start))
      }
    }
  }
  endAt = projectBeats(tracks)
  tr.loopStart = 0
  tr.loopEnd = ticks(endAt)
  if (!tr.loop) {
    if (tr.ticks >= Math.round(endAt * tr.PPQ)) onEndCb?.() // la pieza nueva es más corta que la posición actual
    else scheduleEnd()
  }
}

/** Activa o desactiva el loop, también mientras suena. */
export function setLoop(on: boolean) {
  const tr = transport()
  tr.loop = on
  if (on) {
    if (endId !== null) { tr.clear(endId); endId = null }
  } else if (onEndCb) {
    scheduleEnd() // al desactivar, termina al final de la vuelta actual
  }
}

export function setBpm(bpm: number) {
  transport().bpm.value = bpm
}

export async function play(tracks: CellTrack[], bpm: number, h: PlayHandlers, loop = false) {
  await Tone.start()
  stop()
  if (tracks.length === 0 || projectBeats(tracks) <= 0) { h.onEnd(); return }
  getKit()
  for (const t of tracks) if (t.instrument === 'synth') getSynth(t.sound)
  const tr = transport()
  tr.bpm.value = bpm
  onEndCb = h.onEnd
  tr.loop = loop
  schedule(tracks)
  const tick = () => {
    const beat = tr.ticks / tr.PPQ
    h.onBeat(beat)
    const byCell: Record<string, NoteEvent[]> = {}
    for (const o of occs) if (beat >= o.abs && beat < o.abs + o.ev.duration) (byCell[o.cellId] ??= []).push(o.ev)
    h.onActive(byCell)
    raf = requestAnimationFrame(tick)
  }
  tr.start()
  tick()
}

/** Cambia la música mientras suena, sin reiniciar: la posición actual se mantiene. */
export function update(tracks: CellTrack[]) {
  if (!onEndCb) return
  if (tracks.length === 0 || projectBeats(tracks) <= 0) { onEndCb(); return }
  schedule(tracks)
}

export function stop() {
  cancelAnimationFrame(raf)
  const tr = transport()
  tr.stop()
  tr.cancel()
  tr.loop = false
  endId = null
  onEndCb = null
  occs = []
  Object.values(synths).forEach((ps) => ps.releaseAll())
}

// --- Notas en vivo (piano interactivo) ---
const heldNotes = new Set<string>() // teclas apretadas ahora (por sonido y nota)

export async function noteOn(midi: number, sound: Sound = 'piano') {
  const key = `${sound}:${midi}`
  heldNotes.add(key)
  recOn(midi)
  await Tone.start() // la primera vez tarda: la tecla puede soltarse antes de que termine
  if (heldNotes.has(key)) getSynth(sound).triggerAttack(midiToName(midi))
  else getSynth(sound).triggerAttackRelease(midiToName(midi), 0.2) // se soltó antes de sonar: toque corto
}

export function noteOff(midi: number, sound: Sound = 'piano') {
  heldNotes.delete(`${sound}:${midi}`)
  synths[sound]?.triggerRelease(midiToName(midi))
  recOff(midi)
}

/** Toca un sonido de batería al instante (pads interactivos). */
export async function drumHit(pitch: number) {
  await Tone.start()
  getKit()(pitch, Tone.now())
  recOn(pitch)
  recOff(pitch)
}

// --- Grabación ---
export const COUNT_IN_BEATS = 4

export interface RecHandlers {
  onCountIn: (beat: number) => void // 1..4 durante la cuenta previa
  onStart: () => void // empieza a grabar
}

interface RecState { t0: number; bpm: number; open: Map<number, number>; notes: RecNote[]; started: boolean; timers: number[] }
let rec: RecState | null = null
let clickSynth: Tone.MembraneSynth | null = null

export const isRecording = () => rec !== null

const recBeat = () => (Tone.now() - rec!.t0) * (rec!.bpm / 60)

function recOn(pitch: number) {
  if (!rec || Tone.now() < rec.t0 || rec.open.has(pitch)) return
  rec.open.set(pitch, recBeat())
}

function recOff(pitch: number) {
  if (!rec) return
  const start = rec.open.get(pitch)
  if (start === undefined) return
  rec.open.delete(pitch)
  rec.notes.push({ pitch, start, end: Math.max(recBeat(), start) })
}

/** Cuenta previa de 4 tiempos con metrónomo; luego graba lo que se toque. `backing` suena en loop de fondo. */
export async function startRecording(bpm: number, backing: CellTrack[], h: RecHandlers) {
  await Tone.start()
  stop()
  stopRecording()
  getKit()
  clickSynth ??= new Tone.MembraneSynth({ envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.01 }, octaves: 1 }).toDestination()
  const tr = transport()
  tr.bpm.value = bpm
  const beatSecs = 60 / bpm
  const t0 = Tone.now() + 0.1 + COUNT_IN_BEATS * beatSecs
  rec = { t0, bpm, open: new Map(), notes: [], started: false, timers: [] }
  for (let i = 0; i < COUNT_IN_BEATS; i++) {
    const at = t0 - (COUNT_IN_BEATS - i) * beatSecs
    clickSynth.triggerAttackRelease(i === 0 ? 'G5' : 'C5', 0.03, at)
    rec.timers.push(window.setTimeout(() => h.onCountIn(i + 1), Math.max(0, (at - Tone.now()) * 1000)))
  }
  rec.timers.push(window.setTimeout(() => { if (rec) rec.started = true; h.onStart() }, Math.max(0, (t0 - Tone.now()) * 1000)))
  if (backing.length && projectBeats(backing) > 0) {
    onEndCb = () => {}
    tr.loop = true
    schedule(backing)
    tr.start(t0)
  }
}

/** Termina la grabación y devuelve las notas tocadas (las teclas aún apretadas se cierran ahora). */
export function stopRecording(): RecNote[] {
  if (!rec) return []
  const r = rec
  if (r.started) for (const p of [...r.open.keys()]) recOff(p)
  r.timers.forEach(clearTimeout)
  rec = null
  stop()
  return r.notes.sort((a, b) => a.start - b.start)
}
