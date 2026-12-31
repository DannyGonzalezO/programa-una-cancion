import { marcar } from '../course/pruebas'
import { FULL, type Features } from '../course/features'
import { useMemo } from 'react'
import type { Funcion, Lista, NoteEvent, Propio, RunError } from '../engine/types'
import { GROUP_COLOR, GROUP_LABEL, KITS, KIT_LABEL, SOUNDS, boardPatch, SOUND_LABEL, instrumentOf, type Board, type Cell, type Kit, type Sound } from '../project/types'
import { CodeEditor } from './CodeEditor'
import { LabView, type VizState } from './LabView'
import type { ComponentProps } from 'react'
import { PianoRoll } from './PianoRoll'

export interface CellResult {
  events: NoteEvent[]
  totalBeats: number
  output?: string // lo que imprimió el código
  listas?: Lista[]
  funciones?: Funcion[]
  propio?: Propio | null
  error?: RunError
}

interface Props {
  cell: Cell
  result: CellResult | undefined
  beat: number | null
  active: NoteEvent[]
  showVars: boolean
  playing: boolean
  viz: VizState | undefined
  unlocked: boolean
  keyboard: boolean
  recording: ComponentProps<typeof LabView>['recording']
  onChange: (patch: Partial<Cell>) => void
  onFocus: () => void // el usuario trabaja en esta celda (el instrumento de abajo la sigue)
  onPlay: () => void
  onDelete: () => void
  features?: Features
}

/** Líneas con código (sin contar las vacías ni los comentarios). */
export const codeLines = (code: string) => code.split('\n').filter((l) => l.trim() !== '' && !l.trim().startsWith('#')).length

export function CellView({ cell, result, beat, active, showVars, playing, viz, unlocked, keyboard, recording, onChange, onFocus, onPlay, onDelete, features = FULL }: Props) {
  const color = GROUP_COLOR[cell.group]
  const drum = instrumentOf(cell.group) === 'drums'
  const activeLines = useMemo(() => new Set(active.map((e) => e.line)), [active])
  const step = (key: 'octUp' | 'octDown', d: number) => onChange({ [key]: Math.max(0, Math.min(2, cell[key] + d)) })

  return (
    <section className="win cell" aria-label={`Celda ${cell.title}`} onFocusCapture={onFocus} onPointerDownCapture={onFocus}>
      <div className="ttl cell-ttl">
        <span className="swatch" style={{ background: color }} />
        <input className="sk title-input" type="text" aria-label="Título de la celda" readOnly={!features.editTitle} value={cell.title} onChange={(e) => onChange({ title: e.target.value })} />
        <span className="grow">— {GROUP_LABEL[cell.group]} · {drum ? KIT_LABEL[cell.kit] : SOUND_LABEL[cell.sound]}</span>
        {features.deleteCell && <button className="cb" aria-label="Eliminar celda" onClick={onDelete}>×</button>}
      </div>
      <div className="toolbar">
        {features.cellPlay && <button data-hl="play-celda" className={`btn ${playing ? 'on' : ''}`} onClick={onPlay}>{playing ? 'Detener celda' : 'Reproducir celda'}</button>}
        {features.labMode && <span className="seg" role="group" aria-label="Vista de la celda">
          <button className={`btn ${cell.view === 'editor' ? 'on' : ''}`} aria-pressed={cell.view === 'editor'} onClick={() => onChange({ view: 'editor' })}>Editor</button>
          <button className={`btn ${cell.view === 'lab' ? 'on' : ''}`} aria-pressed={cell.view === 'lab'} onClick={() => onChange({ view: 'lab' })}>Laboratorio</button>
        </span>}
        {features.mute && <button data-hl="mute" className={`btn ${cell.muted ? 'on' : ''}`} aria-pressed={!!cell.muted} onClick={() => { if (!cell.muted) marcar('silenciar'); onChange({ muted: !cell.muted }) }}>{cell.muted ? 'Silenciada 🔇' : 'Silenciar'}</button>}
        {drum && features.sound && <label>Kit <select className="sk" aria-label="Kit de la celda" value={cell.kit} onChange={(e) => onChange({ kit: e.target.value as Kit })}>{KITS.map((k) => <option key={k} value={k}>{KIT_LABEL[k]}</option>)}</select></label>}
        {!drum && (
          <>
            {features.sound && <label>Sonido <select data-hl="sonido" className="sk" aria-label="Sonido de la celda" value={cell.sound} onChange={(e) => onChange({ sound: e.target.value as Sound })}>{SOUNDS.filter((s) => features.sounds.includes(s)).map((s) => <option key={s} value={s}>{SOUND_LABEL[s]}</option>)}</select></label>}
            {features.octaves && <><span>Octavas arriba <button className="btn sq" aria-label="Quitar una octava arriba" onClick={() => step('octUp', -1)}>−</button> {cell.octUp} <button className="btn sq" aria-label="Sumar una octava arriba" onClick={() => step('octUp', 1)}>+</button></span>
            <span>abajo <button className="btn sq" aria-label="Quitar una octava abajo" onClick={() => step('octDown', -1)}>−</button> {cell.octDown} <button className="btn sq" aria-label="Sumar una octava abajo" onClick={() => step('octDown', 1)}>+</button></span></>}
          </>
        )}
      </div>
      {cell.view === 'lab' && features.labMode ? (
        <LabView cell={cell} result={result} viz={viz} beat={beat} active={active} showVars={showVars} unlocked={unlocked} keyboard={keyboard} color={color} onViz={(script) => onChange({ viz: script })} onBoard={(board: Board) => onChange(boardPatch(board))} onSound={(sound: Sound) => onChange({ sound })} onKit={(kit) => onChange({ kit })} recording={recording} />
      ) : (
      <div className="cols">
        {features.editor && <div className="editor-col">
          <CodeEditor code={cell.code} onChange={(code) => onChange({ code })} activeLines={activeLines} errorLine={result?.error?.line ?? null} label={`Código de ${cell.title}`} />
          {features.lineCount && <div className="muted line-count" role="status">{codeLines(cell.code)} {codeLines(cell.code) === 1 ? 'línea' : 'líneas'} de código</div>}
          {result?.output && <div className="out"><div className="out-bar"><b>Salida</b><button className="btn" onClick={() => void navigator.clipboard?.writeText(result.output!)}>Copiar salida</button></div><pre aria-label="Salida del código">{result.output}</pre></div>}
        </div>}
        {features.roll && <div className="roll-wrap">
          <PianoRoll events={result?.events ?? []} totalBeats={result?.totalBeats ?? 4} beat={beat} active={active} showVars={showVars} octUp={cell.octUp} octDown={cell.octDown} drum={drum} color={color} />
          {result?.error && <div className="error">{result.error.type}: {result.error.message}{result.error.line ? ` (línea ${result.error.line})` : ''}</div>}
        </div>}
        {!features.editor && !features.roll && <div className="empty">Aquí irá tu código…</div>}
      </div>
      )}
    </section>
  )
}
