import { useEffect, useMemo, useRef, useState } from 'react'
import { runCode } from './engine/runner'
import { play, setLoop, stop, update } from './engine/sequencer'
import type { NoteEvent, RunResult } from './engine/types'
import { Piano } from './ui/Piano'
import { PianoRoll } from './ui/PianoRoll'
import './App.css'

const SAMPLE = `# Gancho del verso (La menor)
la = 69
do = 72
mi = 76

for i in range(2):
    playNote(la, 0.5)
    playNote(do, 0.5)
    playNote(mi, 1)

playNote(do, 2)
`

export default function App() {
  const [code, setCode] = useState(SAMPLE)
  const [result, setResult] = useState<RunResult | null>(null)
  const [beat, setBeat] = useState<number | null>(null)
  const [active, setActive] = useState<NoteEvent[]>([])
  const [bpm] = useState(100)
  const [showVars, setShowVars] = useState(true)
  const [octUp, setOctUp] = useState(0)
  const [octDown, setOctDown] = useState(0)
  const [loop, setLoopState] = useState(false)
  const [busy, setBusy] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const isPlaying = useRef(false)
  const taRef = useRef<HTMLTextAreaElement>(null)

  // Ejecuta el código al abrir y al editar (con espera) para mostrar las notas sin reproducir.
  useEffect(() => {
    let cancelled = false
    const t = setTimeout(() => {
      runCode(code).then((r) => {
        if (cancelled) return
        setResult(r); setLoadError(null)
        if (isPlaying.current && r.ok) update(r.events, r.totalBeats) // el sonido sigue al código en vivo
      })
        .catch((err) => { if (!cancelled) setLoadError(err instanceof Error ? err.message : String(err)) })
    }, 400)
    return () => { cancelled = true; clearTimeout(t) }
  }, [code])

  const activeLines = useMemo(() => new Set(active.map((e) => e.line)), [active])
  const lines = code.split('\n')

  const onPlay = async () => {
    setBusy(true)
    setLoadError(null)
    let r: RunResult
    try {
      r = await runCode(code)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err))
      setBusy(false)
      return
    }
    setBusy(false)
    setResult(r)
    if (!r.ok) return
    isPlaying.current = true
    await play(r.events, r.totalBeats, bpm, {
      onBeat: setBeat,
      onActive: setActive,
      onEnd: () => { isPlaying.current = false; stop(); setBeat(null); setActive([]) },
    }, loop)
  }
  const toggleLoop = () => { setLoopState(!loop); setLoop(!loop) }
  const onStop = () => { isPlaying.current = false; stop(); setBeat(null); setActive([]) }

  return (
    <div className="win app">
      <div className="ttl">Programa tu música — prototipo (fase 1)</div>
      <div className="toolbar">
        <button className="btn" onClick={onPlay} disabled={busy}>{busy ? 'Ejecutando…' : 'Reproducir'}</button>
        <button className="btn" onClick={onStop}>Detener</button>
        <button className={`btn ${loop ? 'on' : ''}`} aria-pressed={loop} onClick={toggleLoop}>Loop</button>
        <label><input type="checkbox" checked={showVars} onChange={(e) => setShowVars(e.target.checked)} /> Nombres de variables</label>
        <span>Octavas arriba <button className="btn sq" onClick={() => setOctUp(Math.max(0, octUp - 1))}>−</button> {octUp} <button className="btn sq" onClick={() => setOctUp(Math.min(2, octUp + 1))}>+</button></span>
        <span>abajo <button className="btn sq" onClick={() => setOctDown(Math.max(0, octDown - 1))}>−</button> {octDown} <button className="btn sq" onClick={() => setOctDown(Math.min(2, octDown + 1))}>+</button></span>
      </div>
      <div className="cols">
        <div className="editor sk">
          <div className="editor-lines" aria-hidden="true">
            {lines.map((_, i) => <div key={i} className={`ln ${activeLines.has(i + 1) ? 'act' : ''} ${result && !result.ok && result.error?.line === i + 1 ? 'err' : ''}`}>{i + 1}</div>)}
          </div>
          <textarea ref={taRef} value={code} spellCheck={false} onChange={(e) => setCode(e.target.value)} rows={lines.length + 1} aria-label="Código de la celda" />
        </div>
        <div className="roll-wrap">
          <PianoRoll events={result?.events ?? []} totalBeats={result?.totalBeats ?? 4} beat={beat} active={active} showVars={showVars} octUp={octUp} octDown={octDown} />
          {loadError && <div className="error">{loadError}</div>}
          {result && !result.ok && <div className="error">{result.error?.type}: {result.error?.message}{result.error?.line ? ` (línea ${result.error.line})` : ''}</div>}
        </div>
      </div>
      <div className="piano-wrap">
        <div className="piano-title">Piano — haz clic o usa el teclado del computador (número = nota, letra = tecla)</div>
        <Piano playing={active.flatMap((e) => e.pitches)} />
      </div>
    </div>
  )
}
