// Fuentes disponibles (se descargan junto con la app, así que funcionan sin internet).
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-700.css'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/atkinson-hyperlegible/latin-700.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/lexend/latin-400.css'
import '@fontsource/lexend/latin-700.css'
import '@fontsource/pixelify-sans/latin-400.css'
import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource/vt323/latin-400.css'
import '@fontsource/fira-code/latin-400.css'
import '@fontsource/fira-code/latin-700.css'

export interface FontOption { id: string; label: string; stack: string; size: number }

/** Texto de la interfaz (botones, títulos, etiquetas). `size` compensa fuentes que se ven más chicas o grandes. */
export const UI_FONTS: FontOption[] = [
  { id: 'sistema', label: 'Sistema (Tahoma, la de ahora)', stack: "Tahoma,'Segoe UI',Arial,sans-serif", size: 12 },
  { id: 'inter', label: 'Inter — neutra y moderna', stack: "'Inter',sans-serif", size: 12 },
  { id: 'plexsans', label: 'IBM Plex Sans — técnica y clara', stack: "'IBM Plex Sans',sans-serif", size: 12 },
  { id: 'atkinson', label: 'Atkinson Hyperlegible — máxima legibilidad', stack: "'Atkinson Hyperlegible',sans-serif", size: 13 },
  { id: 'nunito', label: 'Nunito — redondeada y amable', stack: "'Nunito',sans-serif", size: 13 },
  { id: 'lexend', label: 'Lexend — pensada para leer rápido', stack: "'Lexend',sans-serif", size: 12 },
  { id: 'plexmono', label: 'IBM Plex Mono — monoespaciada', stack: "'IBM Plex Mono',monospace", size: 12 },
  { id: 'spacemono', label: 'Space Mono — retro monoespaciada', stack: "'Space Mono',monospace", size: 12 },
  { id: 'jetbrains', label: 'JetBrains Mono — de programador', stack: "'JetBrains Mono',monospace", size: 12 },
  { id: 'pixelify', label: 'Pixelify Sans — pixelada', stack: "'Pixelify Sans',sans-serif", size: 14 },
  { id: 'vt323', label: 'VT323 — terminal antigua', stack: "'VT323',monospace", size: 16 },
]

/** Código de las celdas (siempre de ancho fijo). */
export const CODE_FONTS: FontOption[] = [
  { id: 'sistema', label: 'Sistema (Consolas, la de ahora)', stack: "Consolas,'Courier New',monospace", size: 12 },
  { id: 'jetbrains', label: 'JetBrains Mono', stack: "'JetBrains Mono',monospace", size: 12 },
  { id: 'plexmono', label: 'IBM Plex Mono', stack: "'IBM Plex Mono',monospace", size: 12 },
  { id: 'firacode', label: 'Fira Code', stack: "'Fira Code',monospace", size: 12 },
  { id: 'spacemono', label: 'Space Mono', stack: "'Space Mono',monospace", size: 12 },
  { id: 'vt323', label: 'VT323 (terminal antigua)', stack: "'VT323',monospace", size: 16 },
]

export function applyFonts(ui: string, code: string, textColor = '#000000') {
  const u = UI_FONTS.find((f) => f.id === ui) ?? UI_FONTS[0]
  const c = CODE_FONTS.find((f) => f.id === code) ?? CODE_FONTS[0]
  const root = document.documentElement.style
  root.setProperty('--text', /^#[0-9a-f]{6}$/i.test(textColor) ? textColor : '#000000')
  root.setProperty('--ui-font', u.stack)
  root.setProperty('--ui-size', `${u.size}px`)
  root.setProperty('--code-font', c.stack)
  root.setProperty('--code-size', `${c.size}px`)
}
