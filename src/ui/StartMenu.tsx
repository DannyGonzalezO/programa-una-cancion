export const CLASES = [
  'Clase 1: Variables y Notas',
  'Clase 2: Ritmos y bucles',
  'Clase 3: Paralelismo e instrumentalización',
  'Clase 4: Escalas y Listas',
  'Clase 5: Funciones y Acordes',
  'Clase 6: Canción final',
]

interface Props {
  onClase: (n: number) => void
  onLibre: () => void
}

export function StartMenu({ onClase, onLibre }: Props) {
  return (
    <div className="win menu">
      <div className="ttl">Programa una canción</div>
      <div className="menu-body">
        <h1>PROGRAMA UNA CANCIÓN</h1>
        <nav className="menu-list" aria-label="Menú de inicio">
          {CLASES.map((c, i) => (
            <button key={c} className="btn menu-btn" onClick={() => onClase(i + 1)}>{c}</button>
          ))}
          <button className="btn on menu-btn menu-free" onClick={onLibre}>Modo Libre</button>
        </nav>
      </div>
    </div>
  )
}

export function ClaseEnProceso({ n, onBack }: { n: number; onBack: () => void }) {
  return (
    <div className="win menu">
      <div className="ttl">Programa una canción — {CLASES[n - 1]}</div>
      <div className="menu-body">
        <h1>{CLASES[n - 1]}</h1>
        <p role="status">Trabajo en proceso: esta clase aún no está disponible.</p>
        <nav className="menu-list" aria-label="Volver">
          <button className="btn menu-btn" onClick={onBack}>← Volver al menú</button>
        </nav>
      </div>
    </div>
  )
}
