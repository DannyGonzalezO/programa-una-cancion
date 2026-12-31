import { useCallback, useState } from 'react'

export interface Settings {
  showVars: boolean // nombres de variables en el piano roll
  guionEditor: boolean // editor del guion desbloqueado con su clave
  borrador: boolean // clases en borrador visibles (código de acceso)
  unlocked: boolean // «visualizador de apoyo» desbloqueado con el código de acceso
  uiFont: string // fuente del texto de la interfaz (ver fonts.ts)
  codeFont: string // fuente del código
  robotVoice: boolean // el robot «habla» con pitidos mientras aparece su texto
  textColor: string // color del texto de la interfaz (#rrggbb)
}

const KEY = 'ptm.settings.v1'
const DEFAULTS: Settings = { showVars: true, unlocked: false, borrador: false, guionEditor: false, uiFont: 'sistema', codeFont: 'sistema', textColor: '#000000', robotVoice: true }
export const ACCESS_CODE = 'revolver'
export const DRAFT_CODE = 'borrador'

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) }
  } catch { /* se usan los valores por defecto */ }
  return DEFAULTS
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load)
  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch }
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* almacenamiento bloqueado */ }
      return next
    })
  }, [])
  return { settings, update }
}
