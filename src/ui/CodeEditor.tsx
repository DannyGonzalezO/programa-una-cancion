interface Props {
  code: string
  onChange: (code: string) => void
  activeLines: Set<number>
  errorLine: number | null
  label: string
}

const SANGRIA = '    '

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
      <textarea value={code} spellCheck={false} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => onTab(e, code, onChange)} rows={lines.length + 1} aria-label={label} />
    </div>
  )
}
