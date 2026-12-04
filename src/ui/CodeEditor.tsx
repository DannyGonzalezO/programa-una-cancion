interface Props {
  code: string
  onChange: (code: string) => void
  activeLines: Set<number>
  errorLine: number | null
  label: string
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
      <textarea value={code} spellCheck={false} onChange={(e) => onChange(e.target.value)} rows={lines.length + 1} aria-label={label} />
    </div>
  )
}
