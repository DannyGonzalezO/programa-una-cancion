interface Props {
  code: string
  onChange: (code: string) => void
  activeLines: Set<number>
  errorLine: number | null
  label: string
}

const SANGRIA = '    '

/** Reemplaza un tramo como si se hubiera tecleado, para que Ctrl+Z siga funcionando. */
function escribir(ta: HTMLTextAreaElement, desde: number, hasta: number, texto: string, onChange: (c: string) => void) {
  const nuevo = ta.value.slice(0, desde) + texto + ta.value.slice(hasta)
  ta.setSelectionRange(desde, hasta)
  if (!document.execCommand(texto ? 'insertText' : 'delete', false, texto)) {
    onChange(nuevo)
    requestAnimationFrame(() => ta.setSelectionRange(desde + texto.length, desde + texto.length))
  }
}

/** Sangría de la línea que sigue a `linea`: la misma; una más después de «:»; una menos después de return, break… */
export function sangriaSiguiente(linea: string): string {
  const actual = linea.match(/^ */)![0]
  const codigo = linea.replace(/"[^"]*"|'[^']*'/g, '""').replace(/#.*$/, '').trim() // sin textos ni comentarios
  if (codigo.endsWith(':')) return actual + SANGRIA
  const abiertos = (codigo.match(/[([{]/g) ?? []).length > (codigo.match(/[)\]}]/g) ?? []).length
  if (/^(return|break|continue|pass)\b/.test(codigo) && !abiertos) return actual.slice(SANGRIA.length)
  return actual
}

/** Enter mantiene la sangría (como en VS Code); Retroceso al inicio de una línea borra una sangría completa. */
function onSangria(e: React.KeyboardEvent<HTMLTextAreaElement>, onChange: (c: string) => void) {
  if (e.nativeEvent.isComposing || e.ctrlKey || e.metaKey || e.altKey) return
  const ta = e.currentTarget
  const { value, selectionStart: a, selectionEnd: b } = ta
  const antes = value.slice(value.lastIndexOf('\n', a - 1) + 1, a)
  if (e.key === 'Enter') {
    e.preventDefault()
    const sobra = value.slice(b).match(/^ */)![0].length // si se parte una línea, sus espacios no se suman a la sangría
    escribir(ta, a, b + sobra, '\n' + sangriaSiguiente(antes), onChange)
  } else if (e.key === 'Backspace' && a === b && antes.length > 1 && /^ +$/.test(antes)) {
    e.preventDefault()
    escribir(ta, a - (((antes.length - 1) % SANGRIA.length) + 1), a, '', onChange)
  }
}

/** Tab sangra (4 espacios) la línea o las líneas elegidas; Mayús+Tab las des-sangra. Escape suelta el foco para poder seguir con Tab. */
function onTab(e: React.KeyboardEvent<HTMLTextAreaElement>, code: string, onChange: (c: string) => void) {
  if (e.key === 'Escape') { e.currentTarget.blur(); return }
  if (e.key !== 'Tab') return
  e.preventDefault()
  const ta = e.currentTarget
  const { selectionStart: a, selectionEnd: b } = ta
  const ini = code.lastIndexOf('\n', a - 1) + 1
  let fin = code.indexOf('\n', b)
  if (fin < 0) fin = code.length
  const multi = code.slice(a, b).includes('\n')
  let nuevo: string, selA = a, selB = b
  if (!e.shiftKey && !multi) {
    nuevo = code.slice(0, a) + SANGRIA + code.slice(b)
    selA = selB = a + SANGRIA.length
  } else {
    const lineas = code.slice(ini, fin).split('\n')
    const out = lineas.map((l) => (e.shiftKey ? l.replace(/^ {1,4}/, '') : SANGRIA + l))
    const d0 = out[0].length - lineas[0].length
    const dT = out.join('\n').length - lineas.join('\n').length
    nuevo = code.slice(0, ini) + out.join('\n') + code.slice(fin)
    selA = Math.max(ini, a + d0); selB = b + dT
  }
  onChange(nuevo)
  requestAnimationFrame(() => ta.setSelectionRange(selA, selB))
}

export function CodeEditor({ code, onChange, activeLines, errorLine, label }: Props) {
  const lines = code.split('\n')
  return (
    <div className="editor sk">
      <div className="editor-lines" aria-hidden="true">
        {lines.map((_, i) => (
          <div key={i} className={`ln ${activeLines.has(i + 1) ? 'act' : ''} ${errorLine === i + 1 ? 'err' : ''}`}>{i + 1}</div>
        ))}
      </div>
      <textarea value={code} spellCheck={false} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { onSangria(e, onChange); onTab(e, code, onChange) }} rows={lines.length + 1} aria-label={label} />
    </div>
  )
}
