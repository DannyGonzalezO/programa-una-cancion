import { useState } from 'react'

const NAMES: [string, string][] = [['Do', 'C'], ['Do#', 'C#'], ['Re', 'D'], ['Re#', 'D#'], ['Mi', 'E'], ['Fa', 'F'], ['Fa#', 'F#'], ['Sol', 'G'], ['Sol#', 'G#'], ['La', 'A'], ['La#', 'A#'], ['Si', 'B']]

/** Lupa con la guía: nombre de cada nota (europeo y anglosajón) y su número en las octavas 3, 4 y 5. */
export function NotesGuide() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button data-hl="guia" className="btn" aria-label="Guía de notas" title="Guía de notas" onClick={() => setOpen(true)}>🔍 Guía de notas</button>
      {open && (
        <div className="dialog-backdrop" onClick={() => setOpen(false)}>
          <section className="win dialog" role="dialog" aria-label="Guía de notas" onClick={(e) => e.stopPropagation()}>
            <div className="ttl cell-ttl"><span className="grow">Guía de notas</span><button className="cb" aria-label="Cerrar" onClick={() => setOpen(false)}>×</button></div>
            <div className="dialog-body">
              <p className="muted">Cada nota tiene un nombre y un número. Las teclas negras son las notas con #; con un bemol (♭) es la tecla de la izquierda: mi♭ = re#. Cada octava suma 12.</p>
              <table className="notes-guide">
                <thead><tr><th>Nota</th><th>Letra</th><th>Octava 3</th><th>Octava 4</th><th>Octava 5</th></tr></thead>
                <tbody>{NAMES.map(([n, l], i) => <tr key={l}><td>{n}</td><td>{l}</td><td>{48 + i}</td><td>{60 + i}</td><td>{72 + i}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
