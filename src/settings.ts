import { useCallback, useState } from 'react'

export interface Settings {
  showVars: boolean // nombres de variables en el piano roll
  unlocked: boolean // «visualizador de apoyo» desbloqueado con el código de acceso
}

const KEY = 'ptm.settings.v1'
const DEFAULTS: Settings = { showVars: true, unlocked: false }
export const ACCESS_CODE = 'revolver'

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
