import * as Tone from 'tone'
import { projectBeats, trackOffsets, type CellTrack } from './timeline'
import type { NoteEvent } from './types'
import type { Kit, Sound } from '../project/types'
import { SAMPLES } from './samples'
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

// Instrumentos con muestras reales (public/samples/<sonido>/): ver samples.ts
// Volumen por sonido (dB) para que todos suenen parecido de fuerte
const SAMPLE_VOLUME: Partial<Record<Sound, number>> = { guitarraover: -4, guitarradist: -6, bajopua: -2, bajoslap: -2, bajosynth2: -4, guitarramuted: 2 }
const sampleBase = (sound: Sound) => `${import.meta.env.BASE_URL}samples/${sound}/`

/** Usa las muestras cuando ya cargaron; mientras tanto (o si fallan) suena el sintetizador de respaldo. */
function sampled(sound: Sound, fallback: Voice & { volume?: unknown }, volume: number): Voice {
  let ready = false
  const sampler = new Tone.Sampler({ urls: SAMPLES[sound], baseUrl: sampleBase(sound), release: 0.8, onload: () => { ready = true }, onerror: () => { ready = false } }).toDestination()
  sampler.volume.value = volume
  const pick = (): Voice => (ready ? sampler : (fallback as Voice))
  return {
    triggerAttack: (n, t) => pick().triggerAttack(n, t),
    triggerRelease: (n, t) => { fallback.triggerRelease(n, t); if (ready) sampler.triggerRelease(n, t) }, // por si empezó con el respaldo
    triggerAttackRelease: (n, d, t) => pick().triggerAttackRelease(n, d, t),
    releaseAll: () => { fallback.releaseAll(); if (ready) sampler.releaseAll() },
  }
}

/** Empieza a descargar las muestras de un sonido (para que estén listas al tocar). */
export function preloadSound(sound: Sound) {
  if (sound in SAMPLES) getSynth(sound)
}
type DrumFn = (pitch: number, time: number) => void
const kits: Partial<Record<Kit, DrumFn>> = {}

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
    default:
      if (sound in SAMPLES) {
        const bass = sound.startsWith('bajo')
        const fm = sound === 'pianoclasico'
          ? new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle8' }, envelope: { attack: 0.005, decay: 0.3, sustain: 0.25, release: 0.8 } }).toDestination()
          : bass
          ? filtered(Tone.FMSynth, { harmonicity: 1, modulationIndex: 1.5, envelope: { attack: 0.005, decay: 0.5, sustain: 0.35, release: 0.25 }, modulation: { type: 'sine' }, modulationEnvelope: { attack: 0.005, decay: 0.3, sustain: 0.1, release: 0.2 } }, 1400, -4)
          : filtered(Tone.FMSynth, { harmonicity: 2.01, modulationIndex: 6, envelope: { attack: 0.002, decay: 0.9, sustain: 0.05, release: 0.5 }, modulationEnvelope: { attack: 0.002, decay: 0.25, sustain: 0, release: 0.3 } }, 3800, -10)
        ps = sampled(sound, fm, SAMPLE_VOLUME[sound] ?? 0)
      } else {
        ps = new Tone.PolySynth(Tone.Synth, { oscillator: { type: 'triangle8' }, envelope: { attack: 0.005, decay: 0.3, sustain: 0.25, release: 0.8 } }).toDestination()
      }
  }
  return (synths[sound] = ps)
}

function synthKit(): DrumFn {
  if (kits.sintetica) return kits.sintetica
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
  const hat = metal(0.05, -30, 5000)
  const rim = new Tone.MembraneSynth({ pitchDecay: 0.01, octaves: 2, envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.02 } }).toDestination()
  rim.volume.value = -8
  const ride = metal(0.9, -28, 6500)
  const splash = metal(0.5, -26, 5500)
  const china = metal(0.9, -24, 2500)
  const openHat = metal(0.3, -26, 5000)
  const crash = metal(1.2, -24, 3000)
  const fn: DrumFn = (pitch, time) => {
    if (pitch === 0) kick.triggerAttackRelease('C1', 0.2, time)
    else if (pitch === 2) snare.triggerAttackRelease(0.1, time)
    else if (pitch === 4) hat.triggerAttackRelease(0.05, time)
    else if (pitch === 5) openHat.triggerAttackRelease(0.3, time)
    else if (pitch === 7) tom.triggerAttackRelease('G2', 0.25, time)
    else if (pitch === 9) crash.triggerAttackRelease(1, time)
    else if (pitch === 3) rim.triggerAttackRelease('E4', 0.05, time)
    else if (pitch === 8) tom.triggerAttackRelease('C3', 0.25, time)
    else if (pitch === 11) tom.triggerAttackRelease('D2', 0.3, time)
    else if (pitch === 10) ride.triggerAttackRelease(1, time)
    else if (pitch === 12) splash.triggerAttackRelease(0.6, time)
    else if (pitch === 13) china.triggerAttackRelease(1, time)
  }
  return (kits.sintetica = fn)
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
    const kit = t.kit
    for (const off of trackOffsets(t)) {
      for (const e of t.events) {
        occs.push({ cellId: t.id, ev: e, abs: off + e.start })
        tr.schedule((time) => {
          if (drums) e.pitches.forEach((p) => getKit(kit)(p, time))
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
  for (const t of tracks) if (t.instrument === 'drums') getKit(t.kit)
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

// Tone.now() suma un margen de seguridad (lookAhead, 0,1 s) pensado para la reproducción programada.
// Las notas en vivo usan Tone.immediate(): suenan en el instante en que se tocan, sin ese retraso.
const liveTime = () => Tone.immediate()

/** Activa el audio del navegador (necesita un gesto del usuario): así la primera nota no llega tarde. */
export function unlockAudio() {
  if (Tone.getContext().state !== 'running') void Tone.start()
}

export async function noteOn(midi: number, sound: Sound = 'piano') {
  const key = `${sound}:${midi}`
  heldNotes.add(key)
  recOn(midi)
  if (Tone.getContext().state !== 'running') await Tone.start() // solo la primera vez: la tecla puede soltarse antes de que termine
  const voice = getSynth(sound)
  if (heldNotes.has(key)) voice.triggerAttack(midiToName(midi), liveTime())
  else voice.triggerAttackRelease(midiToName(midi), 0.2, liveTime()) // se soltó antes de sonar: toque corto
}

export function noteOff(midi: number, sound: Sound = 'piano') {
  heldNotes.delete(`${sound}:${midi}`)
  synths[sound]?.triggerRelease(midiToName(midi), liveTime())
  recOff(midi)
}

/** Toca un sonido de batería al instante (pads interactivos). */
export async function drumHit(pitch: number, kit: Kit = 'kit_rustico') {
  if (Tone.getContext().state !== 'running') await Tone.start()
  getKit(kit)(pitch, liveTime())
  recOn(pitch)
  recOff(pitch)
}

/** Latencia estimada del equipo (entrada de audio al altavoz), en milisegundos; null si el navegador no la informa. */
export function deviceLatencyMs(): number | null {
  const c = Tone.getContext().rawContext as AudioContext
  const total = (c.baseLatency ?? 0) + ((c as AudioContext & { outputLatency?: number }).outputLatency ?? 0)
  return total > 0 ? Math.round(total * 1000) : null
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

const recBeat = () => (Tone.immediate() - rec!.t0) * (rec!.bpm / 60)

function recOn(pitch: number) {
  if (!rec || Tone.immediate() < rec.t0 || rec.open.has(pitch)) return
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
export async function startRecording(bpm: number, backing: CellTrack[], h: RecHandlers, countIn = COUNT_IN_BEATS) {
  await Tone.start()
  stop()
  stopRecording()
  getKit()
  clickSynth ??= new Tone.MembraneSynth({ envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.01 }, octaves: 1 }).toDestination()
  const tr = transport()
  tr.bpm.value = bpm
  const beatSecs = 60 / bpm
  const t0 = Tone.immediate() + 0.1 + countIn * beatSecs
  rec = { t0, bpm, open: new Map(), notes: [], started: false, timers: [] }
  for (let i = 0; i < countIn; i++) {
    const at = t0 - (countIn - i) * beatSecs
    clickSynth.triggerAttackRelease(i === 0 ? 'G5' : 'C5', 0.03, at)
    rec.timers.push(window.setTimeout(() => h.onCountIn(i + 1), Math.max(0, (at - Tone.immediate()) * 1000)))
  }
  rec.timers.push(window.setTimeout(() => { if (rec) rec.started = true; h.onStart() }, Math.max(0, (t0 - Tone.immediate()) * 1000)))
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

// --- Baterías con muestras reales (public/samples/<kit>/) ---
const KIT_FILES: Record<number, string> = { 0: 'bombo', 2: 'caja', 3: 'aro', 4: 'hihat', 5: 'hihat_ab', 7: 'tom', 8: 'tom_agudo', 9: 'crash', 10: 'ride', 11: 'tom_grave', 12: 'splash', 13: 'china' }
// Sonidos con muestra en cada kit; los que faltan suenan con el kit sintetizado (el potente no trae toms, splash ni china)
const KIT_PRESENT: Partial<Record<Kit, number[]>> = {
  kit_rustico: [0, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13],
  kit_vivo: [0, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13],
  kit_potente: [0, 2, 3, 4, 5, 9, 10],
}

const KIT_GAIN: Record<number, number> = { 4: -9, 5: -7, 10: -5, 12: -5 }

function sampleKit(kit: Kit): DrumFn {
  const synth = synthKit()
  const base = `${import.meta.env.BASE_URL}samples/${kit}/`
  const players = new Map<number, Tone.Player>()
  for (const p of KIT_PRESENT[kit] ?? []) {
    const pl = new Tone.Player(`${base}${KIT_FILES[p]}.mp3`).toDestination()
    pl.volume.value = KIT_GAIN[p] ?? 0 // los platillos agudos se perciben más fuertes que el resto: se bajan un poco
    players.set(p, pl)
  }
  return (pitch, time) => {
    const pl = players.get(pitch)
    if (!pl || !pl.loaded) { synth(pitch, time); return } // sin muestra (o aún cargando): suena el kit sintetizado
    if (pitch === 4) players.get(5)?.stop(time) // el hi-hat cerrado corta al abierto
    pl.start(time)
  }
}

/** Kit de batería listo para tocar (se crea una vez; las muestras se cargan en segundo plano). */
function getKit(kit: Kit = 'kit_rustico'): DrumFn {
  return kits[kit] ?? (kits[kit] = kit === 'sintetica' ? synthKit() : sampleKit(kit))
}

export function preloadKit(kit: Kit) { getKit(kit) }
