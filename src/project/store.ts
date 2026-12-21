import { GROUP_LABEL, type Cell, type Group, type Project } from './types'

const KEY = 'ptm.project.v1'

const TEMPLATES: Record<Group, string> = {
  melodia: `# Melodía
la = 69
do = 72
mi = 76

play(la, 1)
play(do, 1)
play(mi, 2)
`,
  armonia: `# Acordes
Am = [57, 60, 64]
F = [53, 57, 60]

play(Am, 4)
play(F, 4)
`,
  ritmo: `# Ritmo (0 bombo, 2 caja, 3 aro, 4 hi-hat, 5 hi-hat abierto, 7 tom medio, 8 tom agudo, 11 tom grave, 9 crash, 10 ride, 12 splash, 13 china)
bombo = 0
caja = 2
hihat = 4

for i in range(4):
    play(bombo, 0.5)
    play(hihat, 0.5)
    play(caja, 0.5)
    play(hihat, 0.5)
`,
}

const VIZ_EMPTY = `# Visualizador: resalta notas en tu instrumento
# Colores: "rosa", "amarillo", "verde"
# Ejemplo:
#   resaltar(escala_menor(69), "amarillo")
#   resaltar(69, "rosa")
`

export const newId = () => 'c' + Math.random().toString(36).slice(2, 8)

export function newCell(group: Group, n: number, overrides: Partial<Cell> = {}): Cell {
  return {
    id: newId(), title: `${GROUP_LABEL[group]} ${n}`, group, code: TEMPLATES[group],
    startBar: 1, repeat: 1, octUp: 0, octDown: 0, view: 'editor', sound: 'piano', board: 'teclado', kit: 'kit_rustico',
    viz: group === 'ritmo' ? VIZ_EMPTY.replace('escala_menor(69), "amarillo")\n#   resaltar(69, "rosa")', '0, "verde")') : VIZ_EMPTY, ...overrides,
  }
}

export function defaultProject(): Project {
  return {
    bpm: 100,
    cells: [
      newCell('melodia', 1, {
        title: 'Gancho del verso',
        viz: `# Visualizador: La menor
resaltar(escala_menor(69), "amarillo")
resaltar(69, "rosa")
`,
        code: `# Gancho del verso (La menor)
la = 69
do = 72
mi = 76

for i in range(2):
    play(la, 0.5)
    play(do, 0.5)
    play(mi, 1)

play(do, 2)
`,
      }),
      newCell('armonia', 1, {
        title: 'Progresión',
        viz: `# Visualizador: La menor y su acorde
resaltar(escala_menor(69), "amarillo")
resaltar(acorde_menor(69), "verde")
`,
        code: `# Progresión en La menor
Am = [57, 60, 64]
F = [53, 57, 60]
C = [48, 52, 55]
G = [55, 59, 62]

for acorde in [Am, F, C, G]:
    play(acorde, 4)
`,
      }),
      newCell('ritmo', 1, {
        title: 'Batería base',
        viz: `# Visualizador: sonidos que usa el patrón\nresaltar([0, 2, 4], "verde")\n`,
      }),
    ],
  }
}

const MISSING_FIELDS: Partial<Cell> = { view: 'editor', viz: '', octUp: 0, octDown: 0, startBar: 1, repeat: 1, sound: 'piano', board: 'teclado', kit: 'kit_rustico' }

export function loadProject(key: string = KEY, fallback: () => Project = defaultProject): Project {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const p = JSON.parse(raw) as Project
      if (Array.isArray(p.cells) && p.cells.every((c) => typeof c.id === 'string' && typeof c.code === 'string')) {
        // proyectos guardados con versiones anteriores: se completan los campos nuevos
        return { bpm: Number(p.bpm) || 100, beatsPerBar: [2, 3, 4, 5, 6, 7].includes(Number(p.beatsPerBar)) ? Number(p.beatsPerBar) : 4, cells: p.cells.map((c) => ({ ...MISSING_FIELDS, ...c })) }
      }
    }
  } catch { /* se usa el proyecto por defecto */ }
  return fallback()
}

export function saveProject(p: Project, key: string = KEY) {
  try { localStorage.setItem(key, JSON.stringify(p)) } catch { /* almacenamiento lleno o bloqueado */ }
}
