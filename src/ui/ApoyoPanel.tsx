// Visualizador de apoyo (se desbloquea con el código de acceso): elegir raíz y modo, ver el círculo de quintas.
export const NAMES = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
export const MODES: { name: string; intervals: number[] }[] = [
  { name: 'Jónico (mayor)', intervals: [0, 2, 4, 5, 7, 9, 11] },
  { name: 'Dórico', intervals: [0, 2, 3, 5, 7, 9, 10] },
  { name: 'Frigio', intervals: [0, 1, 3, 5, 7, 8, 10] },
  { name: 'Lidio', intervals: [0, 2, 4, 6, 7, 9, 11] },
  { name: 'Mixolidio', intervals: [0, 2, 4, 5, 7, 9, 10] },
  { name: 'Eólico (menor)', intervals: [0, 2, 3, 5, 7, 8, 10] },
  { name: 'Locrio', intervals: [0, 1, 3, 5, 6, 8, 10] },
]

export const apoyoPcs = (root: number, mode: number) => MODES[mode].intervals.map((i) => (root + i) % 12)

interface Props {
  root: number
  mode: number
  onRoot: (r: number) => void
  onMode: (m: number) => void
}

export function ApoyoPanel({ root, mode, onRoot, onMode }: Props) {
  const pcs = apoyoPcs(root, mode)
  return (
    <div className="gb apoyo">
      <div className="apoyo-controls">
        <b>Visualizador de apoyo</b>
        <div className="chips" role="group" aria-label="Nota raíz">
          {NAMES.map((n, i) => <button key={n} className={`btn small ${root === i ? 'on' : ''}`} aria-pressed={root === i} onClick={() => onRoot(i)}>{n}</button>)}
        </div>
        <div className="chips" role="group" aria-label="Modo">
          {MODES.map((m, i) => <button key={m.name} className={`btn small ${mode === i ? 'ong' : ''}`} aria-pressed={mode === i} onClick={() => onMode(i)}>{m.name}</button>)}
        </div>
        <div>Notas: {pcs.map((pc) => NAMES[pc]).join(' · ')}</div>
      </div>
      <div className="sk fifths" role="img" aria-label="Círculo de quintas">
        {Array.from({ length: 12 }, (_, i) => {
          const pc = (i * 7) % 12
          const a = ((i * 30 - 90) * Math.PI) / 180
          const inScale = pcs.includes(pc)
          return (
            <div key={i} className={`fifth ${pc === root ? 'root' : inScale ? 'in' : ''}`} style={{ left: 110 + 80 * Math.cos(a) - 16, top: 110 + 80 * Math.sin(a) - 16 }}>{NAMES[pc]}</div>
          )
        })}
        <div className="fifths-title">Círculo de quintas<br /><b>{NAMES[root]} {MODES[mode].name.split(' ')[0]}</b></div>
      </div>
    </div>
  )
}
