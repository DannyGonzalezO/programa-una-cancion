import { useMemo, useState } from 'react'
import type { NoteEvent, VizMark } from '../engine/types'
import { BOARDS, BOARD_LABEL, SOUNDS, SOUND_LABEL, KITS, KIT_LABEL, instrumentOf, type Board, type Cell, type Kit, type Sound } from '../project/types'
import { ApoyoPanel, MODES, NAMES, apoyoPcs } from './ApoyoPanel'
import { CodeEditor } from './CodeEditor'
import { DrumPads } from './DrumPads'
import { Fretboard } from './Fretboard'
import { Piano } from './Piano'
import { PianoRoll } from './PianoRoll'
import type { CellResult } from './CellView'
import { RecordingPanel, type RecState } from './RecordingPanel'
import type { Transcription } from '../engine/transcribe'

export interface VizState {
  marks: VizMark[]
  error?: { type: string; message: string; line: number | null }
}

interface Props {
  cell: Cell
  result: CellResult | undefined
  viz: VizState | undefined
  beat: number | null
  active: NoteEvent[]
  showVars: boolean
  unlocked: boolean
  keyboard: boolean
  color: string
  onViz: (script: string) => void
  onBoard: (b: Board) => void
  onSound: (s: Sound) => void
  onKit: (k: Kit) => void
  recording: {
    rec: RecState
    busy: boolean
    backing: boolean
    take: Transcription | null
    onBacking: (on: boolean) => void
    onRecord: () => void
    onStop: () => void
    onAppend: () => void
    onDiscard: () => void
  }
}

export function LabView({ cell, result, viz, beat, active, showVars, unlocked, keyboard, color, onViz, onBoard, onSound, onKit, recording }: Props) {
  const drum = instrumentOf(cell.group) === 'drums'
  const [dev, setDev] = useState(false) // false = Visualizador, true = Desarrollo de Visualizador
  const [apoyo, setApoyo] = useState(false)
  const [root, setRoot] = useState(9) // La
  const [mode, setMode] = useState(5) // Eólico (menor)
  const apoyoOn = unlocked && apoyo && !drum

  // color por nota: en el piano vale para todas las octavas (nombre de nota); en la batería, por sonido
  const colors = useMemo(() => {
    const m = new Map<number, string>()
    if (apoyoOn) {
      apoyoPcs(root, mode).forEach((pc) => m.set(pc, 'amarillo'))
      m.set(root, 'rosa')
    } else {
      for (const k of viz?.marks ?? []) m.set(drum ? k.pitch : k.pitch % 12, k.color)
    }
    return m
  }, [apoyoOn, root, mode, viz, drum])
  const colorOf = (p: number) => colors.get(drum ? p : p % 12) ?? null
  const pitches = active.flatMap((e) => e.pitches)

  let note: string
  if (apoyoOn) note = `Visualizador de apoyo activo: ${NAMES[root]} ${MODES[mode].name}.`
  else if (colors.size === 0) note = 'Tu visualizador aún no resalta nada: no se destaca ninguna nota.'
  else note = drum ? `Tu visualizador resalta ${colors.size} sonido${colors.size === 1 ? '' : 's'}.` : `Tu visualizador resalta ${colors.size} nota${colors.size === 1 ? '' : 's'} (en todas las octavas).`

  return (
    <div className="lab">
      <div className="lab-main">
        <div className="lab-bar">
          {drum ? <label>Kit <select className="sk" aria-label="Kit de batería" value={cell.kit} onChange={(e) => onKit(e.target.value as Kit)}>{KITS.map((k) => <option key={k} value={k}>{KIT_LABEL[k]}</option>)}</select></label> : (
            <span className="seg" role="group" aria-label="Instrumento">
              {BOARDS.map((b) => <button key={b} className={`btn ${cell.board === b ? 'on' : ''}`} aria-pressed={cell.board === b} onClick={() => onBoard(b)}>{BOARD_LABEL[b]}</button>)}
            </span>
          )}
          {!drum && <label>Sonido <select className="sk" aria-label="Sonido del instrumento" value={cell.sound} onChange={(e) => onSound(e.target.value as Sound)}>{SOUNDS.map((x) => <option key={x} value={x}>{SOUND_LABEL[x]}</option>)}</select></label>}
          <span className="grow" />
          {unlocked && !drum && <button className={`btn ${apoyo ? 'ong' : ''}`} aria-pressed={apoyo} onClick={() => setApoyo(!apoyo)}>Visualizador de apoyo</button>}
          <span className="seg" role="group" aria-label="Modo del laboratorio">
            <button className={`btn ${!dev ? 'ong' : ''}`} aria-pressed={!dev} onClick={() => setDev(false)}>Visualizador</button>
            <button className={`btn ${dev ? 'ong' : ''}`} aria-pressed={dev} onClick={() => setDev(true)}>Desarrollo de Visualizador</button>
          </span>
        </div>
        {drum ? <DrumPads playing={pitches} colorOf={colorOf} kit={cell.kit} keyboard={keyboard} /> : cell.board === 'teclado' ? <Piano playing={pitches} colorOf={colorOf} sound={cell.sound} keyboard={keyboard} /> : <Fretboard kind={cell.board} sound={cell.sound} playing={pitches} colorOf={colorOf} keyboard={keyboard} />}
        <div role="status">{note}</div>
        <RecordingPanel drum={drum} {...recording} />
        {apoyoOn && <ApoyoPanel root={root} mode={mode} onRoot={setRoot} onMode={setMode} />}
        <PianoRoll events={result?.events ?? []} totalBeats={result?.totalBeats ?? 4} beat={beat} active={active} showVars={showVars} octUp={cell.octUp} octDown={cell.octDown} drum={drum} color={color} colorOf={colorOf} />
        <div className="muted">Las teclas del piano roll llevan las mismas marcas de color que el instrumento.</div>
      </div>
      {dev && (
        <div className="lab-side">
          <b>Script del visualizador</b>
          <CodeEditor code={cell.viz} onChange={onViz} activeLines={new Set()} errorLine={viz?.error?.line ?? null} label={`Visualizador de ${cell.title}`} />
          {viz?.error && <div className="error">{viz.error.type}: {viz.error.message}{viz.error.line ? ` (línea ${viz.error.line})` : ''}</div>}
          <div className="muted help">
            <code>resaltar(nota, color)</code> — colores: <code>"rosa"</code>, <code>"amarillo"</code>, <code>"verde"</code>. La nota puede ser un número o una lista.<br />
            Ayudas: <code>escala_mayor(raiz)</code>, <code>escala_menor(raiz)</code>, <code>acorde_mayor(raiz)</code>, <code>acorde_menor(raiz)</code>.
          </div>
        </div>
      )}
    </div>
  )
}
