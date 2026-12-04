import { useMemo, useRef, useState } from 'react'
import { runCode } from './engine/runner'
import { play, stop } from './engine/sequencer'
import type { NoteEvent, RunResult } from './engine/types'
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
  const [busy, setBusy] = useState(false)
  const taRef = useRef<HTMLTextAreaElement>(null)

  const activeLines = useMemo(() => new Set(active.map((e) => e.line)), [active])
  const lines = code.split('\n')

  const onPlay = async () => {
    setBusy(true)
    const r = await runCode(code)
    setBusy(false)
    setResult(r)
    if (!r.ok) return
    await play(r.events, r.totalBeats, bpm, {
      onBeat: setBeat,
      onActive: setActive,
      onEnd: () => { stop(); setBeat(null); setActive([]) },
    })
  }
  const onStop = () => { stop(); setBeat(null); setActive([]) }

  return (
    <div className="win app">
      <div className="ttl">Programa tu música — prototipo (fase 1)</div>
      <div className="toolbar">
        <button className="btn" onClick={onPlay} disabled={busy}>{busy ? 'Cargando Python…' : 'Reproducir'}</button>
        <button className="btn" onClick={onStop}>Detener</button>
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
          {result && !result.ok && <div className="error">{result.error?.type}: {result.error?.message}{result.error?.line ? ` (línea ${result.error.line})` : ''}</div>}
        </div>
      </div>
    </div>
  )
}
