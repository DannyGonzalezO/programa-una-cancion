import { useState } from 'react'
import { ACCESS_CODE, type Settings } from '../settings'

interface Props {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onClose: () => void
}

export function SettingsDialog({ settings, onChange, onClose }: Props) {
  const [code, setCode] = useState('')
  const tryCode = (value: string) => {
    setCode(value)
    if (value.trim().toLowerCase() === ACCESS_CODE) onChange({ unlocked: true })
  }
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <section className="win dialog" role="dialog" aria-label="Configuración" onClick={(e) => e.stopPropagation()}>
        <div className="ttl cell-ttl"><span className="grow">Configuración</span><button className="cb" aria-label="Cerrar" onClick={onClose}>×</button></div>
        <div className="dialog-body">
          <label><input type="checkbox" checked={settings.showVars} onChange={(e) => onChange({ showVars: e.target.checked })} /> Mostrar nombres de variables en el piano roll</label>
          <div className="gb">
            <label htmlFor="codigo">Código de acceso</label>
            <input id="codigo" className="sk code-input" type="text" value={code} onChange={(e) => tryCode(e.target.value)} placeholder="Escribe un código" autoComplete="off" />
            {settings.unlocked && <b>Desbloqueado: el Laboratorio ahora incluye el visualizador de apoyo (escalas, modos y círculo de quintas).</b>}
          </div>
          <div className="muted">
            Créditos de sonidos: muestras de Karoryfer Samples y del soundfont Fluid R3 GM (Frank Wen, CC BY 3.0, vía midi-js-soundfonts). Detalle en <a href={`${import.meta.env.BASE_URL}samples/CREDITOS.txt`} target="_blank" rel="noreferrer">CREDITOS.txt</a>.
          </div>
        </div>
      </section>
    </div>
  )
}
