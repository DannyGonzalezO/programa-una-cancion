import { useContext } from 'react'
import { CompasContext } from './compas'
import type { Transcription } from '../engine/transcribe'

export type RecState = { phase: 'count'; count: number } | { phase: 'rec' } | null

interface Props {
  drum: boolean
  rec: RecState // estado de la grabación de ESTA celda
  busy: boolean // otra celda está grabando
  backing: boolean
  take: Transcription | null
  onBacking: (on: boolean) => void
  onRecord: () => void
  onStop: () => void
  onAppend: () => void
  onDiscard: () => void
}

export function RecordingPanel({ drum, rec, busy, backing, take, onBacking, onRecord, onStop, onAppend, onDiscard }: Props) {
  const bpb = useContext(CompasContext)
  return (
    <div className="rec" aria-label="Grabación">
      <div className="rec-bar">
        <b>Grabación</b>
        {rec ? (
          <button className="btn on" onClick={onStop}>Detener grabación</button>
        ) : (
          <button className="btn" disabled={busy} onClick={onRecord}>● Grabar</button>
        )}
        <label><input type="checkbox" checked={backing} disabled={!!rec} onChange={(e) => onBacking(e.target.checked)} /> Acompañar con las otras celdas</label>
        <span role="status" className="muted">
          {rec?.phase === 'count' && `Cuenta previa: ${rec.count}…`}
          {rec?.phase === 'rec' && `Grabando: toca ${drum ? 'los pads' : 'el piano'} (se redondea a corcheas)`}
          {!rec && !take && `Se cuentan ${bpb} tiempos y luego se graba lo que toques.`}
        </span>
      </div>
      {take && !rec && (
        <div className="rec-take">
          {take.count === 0 ? (
            <div>No se tocó ninguna nota.</div>
          ) : (
            <>
              <pre className="rec-code" aria-label="Código de la grabación">{take.lines.join('\n')}</pre>
              {take.repeat && (
                <div className="muted">
                  Las líneas {take.repeat.from}–{take.repeat.to} se repiten {take.repeat.times} veces seguidas: podrías usar un <code>for</code>.
                </div>
              )}
            </>
          )}
          <div className="rec-actions">
            {take.count > 0 && <button className="btn on" onClick={onAppend}>Agregar al final del código</button>}
            <button className="btn" onClick={onDiscard}>Descartar</button>
          </div>
        </div>
      )}
    </div>
  )
}
