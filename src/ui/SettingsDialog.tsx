import { useState } from 'react'
import { EDITOR_CODE } from '../course/guion-edits'
import { ACCESS_CODE, DRAFT_CODE, type Settings } from '../settings'
import { CODE_FONTS, UI_FONTS } from '../fonts'
import { deviceLatencyMs } from '../engine/sequencer'

interface Props {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onClose: () => void
}

export function SettingsDialog({ settings, onChange, onClose }: Props) {
  const [code, setCode] = useState('')
  const latency = deviceLatencyMs()
  const tryCode = (value: string) => {
    setCode(value)
    if (value.trim().toLowerCase() === ACCESS_CODE) onChange({ unlocked: true })
    if (value.trim().toLowerCase() === DRAFT_CODE) onChange({ borrador: true })
    if (value.trim().toLowerCase() === EDITOR_CODE) onChange({ guionEditor: true })
  }
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <section className="win dialog" role="dialog" aria-label="Configuración" onClick={(e) => e.stopPropagation()}>
        <div className="ttl cell-ttl"><span className="grow">Configuración</span><button className="cb" aria-label="Cerrar" onClick={onClose}>×</button></div>
        <div className="dialog-body">
          <label><input type="checkbox" checked={settings.robotVoice} onChange={(e) => onChange({ robotVoice: e.target.checked })} /> Voz del robot (pitidos mientras habla)</label>
          <label><input type="checkbox" checked={settings.showVars} onChange={(e) => onChange({ showVars: e.target.checked })} /> Mostrar nombres de variables en el piano roll</label>
          <div className="gb">
            <label>Fuente del texto <select className="sk" aria-label="Fuente del texto" value={settings.uiFont} onChange={(e) => onChange({ uiFont: e.target.value })}>{UI_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
            <label>Color del texto <input type="color" aria-label="Color del texto" value={settings.textColor} onChange={(e) => onChange({ textColor: e.target.value })} /></label>{' '}
            <button className="btn small" onClick={() => onChange({ textColor: '#000000' })}>Negro</button>{' '}<button className="btn small" onClick={() => onChange({ textColor: '#282733' })}>Azul oscuro</button>
            <label>Fuente del código <select className="sk" aria-label="Fuente del código" value={settings.codeFont} onChange={(e) => onChange({ codeFont: e.target.value })}>{CODE_FONTS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
          </div>
          <div className="gb">
            <label htmlFor="codigo">Código de acceso</label>
            <input id="codigo" className="sk code-input" type="text" value={code} onChange={(e) => tryCode(e.target.value)} placeholder="Escribe un código" autoComplete="off" />
            {settings.borrador && <span><b>Desbloqueado: clases en borrador (Clases 4 y 5).</b>{' '}<button className="btn small" onClick={() => { setCode(''); onChange({ borrador: false }) }}>Volver a bloquear</button></span>}
            {settings.guionEditor && <b>Desbloqueado: en el menú de inicio aparece «Editor del guion».</b>}
            {settings.unlocked && <b>Desbloqueado: el Laboratorio ahora incluye el visualizador de apoyo (escalas, modos y círculo de quintas).</b>}
          </div>
          <div className="muted">{latency === null ? 'Latencia del audio de este equipo: el navegador no la informa.' : `Latencia del audio de este equipo: unos ${latency} ms (depende de la tarjeta de sonido; con audífonos con cable suele ser menor que con bluetooth).`}</div>
          <div className="muted">
            Créditos de sonidos: muestras de Karoryfer Samples y del soundfont Fluid R3 GM (Frank Wen, CC BY 3.0, vía midi-js-soundfonts). Detalle en <a href={`${import.meta.env.BASE_URL}samples/CREDITOS.txt`} target="_blank" rel="noreferrer">CREDITOS.txt</a>.
          </div>
        </div>
      </section>
    </div>
  )
}
