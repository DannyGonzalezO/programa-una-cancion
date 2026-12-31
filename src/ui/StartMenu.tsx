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
  onSettings: () => void
  borradores: number[] // clases en borrador que están desbloqueadas
  onEditor?: () => void // solo con la clave del editor del guion
}

export function StartMenu({ onClase, onLibre, onSettings, onEditor, borradores }: Props) {
  return (
    <div className="win menu">
      <div className="ttl">Programa una canción</div>
      <div className="menu-body">
        <h1>PROGRAMA UNA CANCIÓN</h1>
        <nav className="menu-list" aria-label="Menú de inicio">
          {CLASES.map((c, i) => (
            <button key={c} className="btn menu-btn" onClick={() => onClase(i + 1)}>{c}{borradores.includes(i + 1) ? ' (borrador)' : ''}</button>
          ))}
          <button className="btn on menu-btn menu-free" onClick={onLibre}>Modo Libre</button>
          {onEditor && <button className="btn menu-btn" onClick={onEditor}>Editor del guion</button>}
          <button className="btn menu-btn" onClick={onSettings}>Configuración</button>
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
