// Convierte lo que el estudiante tocó (notas con tiempos reales) en código playNote/rest.

export interface RecNote {
  pitch: number
  start: number // en tiempos (negras), desde el inicio de la grabación
  end: number
}

export interface Transcription {
  lines: string[] // la primera línea es un comentario; el resto son sentencias
  count: number // notas o acordes transcritos
  /** Bloque de líneas que se repite seguido (números de línea desde 1, incluyendo el comentario). */
  repeat: { from: number; to: number; times: number } | null
}

const GRID = 0.5 // se cuantiza a corcheas

const q = (x: number) => Math.round(x / GRID) * GRID
const fmt = (x: number) => String(Number(x.toFixed(3)))
const call = (pitches: number[], dur: number) =>
  pitches.length === 1 ? `playNote(${pitches[0]}, ${fmt(dur)})` : `playNote([${pitches.join(', ')}], ${fmt(dur)})`

export function transcribe(notes: RecNote[], bpm: number, kind: 'synth' | 'drums'): Transcription {
  const header = `# Grabación · corcheas · ${bpm} bpm`
  // 1. cuantizar: el inicio a la corchea más cercana; la duración, al menos una corchea
  const onsets = new Map<number, { pitches: Set<number>; dur: number }>()
  for (const n of notes) {
    const s = q(Math.max(0, n.start))
    const dur = Math.max(GRID, q(n.end - n.start))
    const o = onsets.get(s) ?? { pitches: new Set<number>(), dur: 0 }
    o.pitches.add(n.pitch)
    o.dur = Math.max(o.dur, dur)
    onsets.set(s, o)
  }
  const starts = [...onsets.keys()].sort((a, b) => a - b)

  // 2. generar sentencias: notas simultáneas = acorde; los silencios entre medio, con rest()
  const stmts: string[] = []
  let cursor = 0
  starts.forEach((s, i) => {
    const o = onsets.get(s)!
    const gap = i + 1 < starts.length ? starts[i + 1] - s : Infinity
    // la batería no tiene duración: golpe corto y silencio; un instrumento melódico dura hasta la siguiente nota
    const dur = kind === 'drums' ? GRID : Math.min(o.dur, gap)
    if (s > cursor) stmts.push(`rest(${fmt(s - cursor)})`)
    stmts.push(call([...o.pitches].sort((a, b) => a - b), dur))
    cursor = s + dur
  })

  return { lines: stmts.length ? [header, ...stmts] : [header], count: starts.length, repeat: findRepeat(stmts) }
}

/** Busca el bloque de sentencias que más líneas cubre al repetirse seguido (sugerencia de `for`). */
export function findRepeat(stmts: string[]): Transcription['repeat'] {
  let best: { i: number; k: number; r: number } | null = null
  for (let k = 1; k <= Math.floor(stmts.length / 2); k++) {
    for (let i = 0; i + 2 * k <= stmts.length; i++) {
      let r = 1
      while (i + (r + 1) * k <= stmts.length && stmts.slice(i, i + k).every((s, j) => s === stmts[i + r * k + j])) r++
      if (r >= 2 && (r >= 3 || k * r >= 4) && (!best || k * r > best.k * best.r)) best = { i, k, r }
    }
  }
  // números de línea contando el comentario inicial como línea 1
  return best ? { from: best.i + 2, to: best.i + best.k + 1, times: best.r } : null
}
