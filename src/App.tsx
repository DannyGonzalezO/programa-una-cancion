import { marcar, pasoActual, reiniciarPruebas } from './course/pruebas'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { runLlamada, runCode, runProbe, runVisualizer } from './engine/runner'
import { play, preloadKit, preloadSound, setBpm, setLoop, startRecording, stop, stopRecording, update } from './engine/sequencer'
import { transcribe, type Transcription } from './engine/transcribe'
import { localBeat, type CellTrack } from './engine/timeline'
import type { NoteEvent } from './engine/types'
import { useSettings, type Settings } from './settings'
import { applyFonts } from './fonts'
import { useOffline, type OfflineState } from './offline'
import { loadProject, newCell, saveProject } from './project/store'
import { BOARDS, BOARD_LABEL, GROUPS, GROUP_COLOR, GROUP_LABEL, SOUNDS, SOUND_LABEL, KITS, KIT_LABEL, boardPatch, type Kit, type Sound, instrumentOf, type Cell, type Group, type Modulo, type Project } from './project/types'
import { ArrangementView } from './ui/ArrangementView'
import { CellView, type CellResult } from './ui/CellView'
import type { VizState } from './ui/LabView'
import type { RecState } from './ui/RecordingPanel'
import { ClaseEnProceso, StartMenu } from './ui/StartMenu'
import { FULL, type Features } from './course/features'
import { BORRADORES, LESSONS, extrasAt, featuresAt, type Lesson, type LessonStep } from './course/lessons'
import type { TaskCtx } from './course/kit'
import { LessonPopup, PreguntaDialog, RobotCorner } from './ui/Lesson'
import { SettingsDialog } from './ui/SettingsDialog'
import { NotesGuide } from './ui/NotesGuide'
import { CompasContext, COMPASES } from './ui/compas'
import { GuionEditor } from './ui/GuionEditor'
import { withEdits } from './course/guion-edits'
import { DrumPads } from './ui/DrumPads'
import { Fretboard } from './ui/Fretboard'
import { Piano } from './ui/Piano'
import { EscalaViva, ListaViva, ModuloMusical, PanelImprovisar, type Improv } from './ui/Herramientas'
import { LaboratorioAcordes, Cajas, Pedalera, type EnPiano } from './ui/Maquinas'
import { LA_MENOR, notasDelModulo, tonicaMidi } from './course/escalas'
import './App.css'

function OfflineChip({ state, retry }: { state: OfflineState; retry: () => void }) {
  let text: string, cls = ''
  switch (state.kind) {
    case 'ready': return null // todo descargado: no hace falta mostrar nada
    case 'installing': text = `Preparando para usar sin internet… ${state.done}/${state.total} archivos (${Math.round((state.done / Math.max(1, state.total)) * 100)} %)`; break
    case 'checking': text = 'Comprobando descarga sin internet…'; break
    case 'error': text = `Sin preparar para uso sin internet: ${state.message}`; cls = 'bad'; break
    case 'unsupported': text = 'Este navegador no permite trabajar sin internet'; cls = 'bad'; break
    default: text = 'Modo desarrollo (sin caché offline)'
  }
  return (
    <span className={`chip ${cls}`} role="status">
      {text}
      {state.kind === 'error' && <button className="btn" onClick={retry}>Reintentar</button>}
    </span>
  )
}

type Mode = 'all' | string // 'all' = todo el proyecto; otro valor = id de una celda en solitario

function Workspace({ onMenu, settings, updateSettings, lesson }: { onMenu: () => void; settings: Settings; updateSettings: (patch: Partial<Settings>) => void; lesson?: Lesson }) {
    const [project, setProject] = useState<Project>(() => (lesson ? lesson.project() : loadProject()))
  const [step, setStep] = useState(0)
  const [reached, setReached] = useState(0)
  useEffect(() => { reiniciarPruebas() }, [lesson?.n])
  useEffect(() => { pasoActual(lesson?.n ?? 0, step) }, [lesson?.n, step])
  const [popup, setPopup] = useState(!!lesson)
  const [dudas, setDudas] = useState(false) // el estudiante dijo que tiene dudas: el robot repite el enunciado
  const [preguntando, setPreguntando] = useState(false) // ventana «¿tienes dudas o terminaste?»
  const [trabajando, setTrabajando] = useState(false) // el alumno está haciendo una actividad y el robot espera
  const features: Features = lesson ? featuresAt(lesson, reached) : FULL
  const herramienta = lesson?.steps[step].herramienta
  const modulo: Modulo = herramienta === 'grados' ? { tonica: 0, tipo: 'mayor' } : project.modulo ?? { tonica: 0, tipo: 'mayor' }
  const runOpts = { ayudas: lesson?.ayudas !== false, extras: (lesson ? extrasAt(lesson, reached) : []).map((e) => (e === 'modulo' || e === 'propio' ? `${e}:${tonicaMidi(modulo)}:${modulo.tipo}` : e)) }
  const optsKey = JSON.stringify(runOpts)
  const optsRef = useRef(runOpts)
  optsRef.current = runOpts
  /** Las demás celdas reciben además las funciones de la celda «Mis funciones», si la hay. */
  const optsDe = (c: Cell) => {
    const b = projectRef.current.cells.find((x) => x.biblioteca)
    return b && b.id !== c.id ? { ...optsRef.current, extras: [`biblio:${b.code}`, ...optsRef.current.extras] } : optsRef.current
  }
  const claveDe = (c: Cell) => JSON.stringify(optsDe(c)) + '|' + c.code
  const [groupSel, setGroup] = useState<Group>(lesson?.base.tabs[0] ?? 'melodia')
  const group: Group = features.tabs.includes(groupSel) ? groupSel : features.tabs[0]
  const snaps = useRef<Record<number, Record<string, string>>>({}) // código de cada celda tal como quedó al salir de cada paso
  const snapCells = useRef<Record<number, Cell[]>>({}) // las celdas completas, por si otro paso las reemplazó
  /** Celdas y código que pone un paso al llegar a él por primera vez. */
  const applyStep = (p: Project, s: LessonStep): Project => {
    let cells = p.cells
    if (s.cells) {
      const made = s.cells.map((c, i) => newCell(c.group, i + 1, { title: c.title, code: c.code, ...(c.sound ? { sound: c.sound } : {}), ...(c.kit ? { kit: c.kit } : {}), ...(c.oculta ? { oculta: true } : {}) }))
      cells = s.replace ? made : [...cells, ...made]
    }
    if (s.code !== undefined) {
      const first = p.cells[0]?.id
      const code = typeof s.code === 'function' ? s.code((paso) => (first ? snaps.current[paso]?.[first] : undefined)) : s.code
      cells = cells.map((x, i) => (i === 0 ? { ...x, code } : x))
    }
    if (s.cellPatch) cells = cells.map((x, i) => (s.cellPatch![i] ? { ...x, ...s.cellPatch![i] } : x))
    return cells === p.cells ? p : { ...p, cells }
  }
  const goStep = (n: number) => {
    if (herramienta === 'improvisar' || lesson?.steps[n].herramienta === 'improvisar') { finish(); setLoopState(false); setLoop(false) }
    if (lesson) {
      const cur = projectRef.current
      snaps.current[step] = Object.fromEntries(cur.cells.map((c) => [c.id, c.code]))
      snapCells.current[step] = cur.cells
      const s = lesson.steps[n]
      const saved = snaps.current[n]
      // al volver a un paso se recupera el código que había al salir de él; la primera vez se aplica lo que trae el paso
      if (saved && Object.keys(saved).every((id) => cur.cells.some((c) => c.id === id))) {
        setProject((p) => ({ ...p, cells: p.cells.map((c) => (saved[c.id] !== undefined ? { ...c, code: saved[c.id] } : c)) }))
      } else if (snapCells.current[n]) setProject((p) => ({ ...p, cells: snapCells.current[n] })) // otro paso reemplazó las celdas: vuelven las de antes
      else setProject((p) => applyStep(p, s))
      if (s.tab) setGroup(s.tab)
    }
    setTrabajando(false)
    setDudas(false)
    setStep(n)
    setReached((r) => Math.max(r, n))
  }
  const [tests, setTests] = useState<TaskCtx['tests']>({ state: 'none' })
  const [results, setResults] = useState<Record<string, CellResult>>({})
  const [view, setView] = useState<'celdas' | 'arreglo'>('celdas')
  const [mode, setMode] = useState<Mode | null>(null)
  const [beat, setBeat] = useState<number | null>(null)
  const [active, setActive] = useState<Record<string, NoteEvent[]>>({})
  const [loop, setLoopState] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [vizResults, setVizResults] = useState<Record<string, VizState>>({})
  const [recCell, setRecCell] = useState<{ id: string; state: Exclude<RecState, null> } | null>(null)
  const [takes, setTakes] = useState<Record<string, Transcription>>({})
  const [focusId, setFocusId] = useState<string | null>(null) // última celda en que trabajó el usuario
  const [backing, setBacking] = useState(true)
  const lastViz = useRef<Record<string, string>>({})
  const offline = useOffline()
  const modeRef = useRef<Mode | null>(null)
  const lastCode = useRef<Record<string, string>>({})
  const resultsRef = useRef(results)
  resultsRef.current = results
  const projectRef = useRef(project)
  projectRef.current = project

  /** Celdas que suenan en un modo. En solitario la celda suena una vez desde el inicio. */
  const tracksFor = (m: Mode, p: Project, res: Record<string, CellResult>): CellTrack[] =>
    p.cells
      .filter((c) => (m === 'all' ? !c.muted && !c.biblioteca : c.id === m) && (res[c.id]?.totalBeats ?? 0) > 0)
      .map((c) => ({
        id: c.id, instrument: instrumentOf(c.group), sound: c.sound, kit: c.kit, events: res[c.id]!.events, totalBeats: res[c.id]!.totalBeats,
        startBar: m === 'all' ? c.startBar : 1, repeat: m === 'all' ? c.repeat : 1, bpb: p.beatsPerBar ?? 4,
      }))

  const runCell = async (c: Cell) => {
    const r = await runCode(c.code, optsDe(c))
    setResults((prev) => {
      const old = prev[c.id]
      // con error se conserva la última versión válida (visual y sonido)
      const next: CellResult = r.ok ? { events: r.events, totalBeats: r.totalBeats, output: r.output, listas: r.listas, funciones: r.funciones, propio: r.propio } : { events: old?.events ?? [], totalBeats: old?.totalBeats ?? 0, output: r.output, listas: old?.listas, funciones: old?.funciones, propio: old?.propio, error: r.error }
      const merged = { ...prev, [c.id]: next }
      resultsRef.current = merged
      return merged
    })
  }

  // Ejecuta las celdas cuyo código cambió (con espera), al abrir y al editar.
  useEffect(() => {
    const t = setTimeout(() => {
      for (const c of project.cells) {
        const key = claveDe(c)
        if (lastCode.current[c.id] !== key) { lastCode.current[c.id] = key; void runCell(c) }
      }
    }, 400)
    return () => clearTimeout(t)
  }, [project.cells, optsKey])

  // Ejecuta los scripts de visualizador que cambiaron (con espera), al abrir y al editar.
  useEffect(() => {
    const t = setTimeout(() => {
      for (const c of project.cells) {
        if (lastViz.current[c.id] === c.viz) continue
        lastViz.current[c.id] = c.viz
        void runVisualizer(c.viz).then((r) =>
          // con error se conservan las últimas marcas válidas
          setVizResults((prev) => ({ ...prev, [c.id]: r.ok ? { marks: r.marks } : { marks: prev[c.id]?.marks ?? [], error: r.error } })),
        )
      }
    }, 400)
    return () => clearTimeout(t)
  }, [project.cells])

  // El sonido sigue a los cambios (código, inicio, repeticiones) mientras se reproduce.
  useEffect(() => {
    if (modeRef.current) update(tracksFor(modeRef.current, project, results))
  }, [results, project.cells])

  // descarga con tiempo las muestras de los sonidos que usan las celdas
  const soundsKey = project.cells.map((c) => c.sound).join()
  useEffect(() => { project.cells.forEach((c) => preloadSound(c.sound)) }, [soundsKey])
  const kitsKey = project.cells.map((c) => c.kit).join()
  useEffect(() => { project.cells.forEach((c) => c.group === 'ritmo' && preloadKit(c.kit)) }, [kitsKey])
  // al volver al menú: se detiene el sonido y se guarda el proyecto
  useEffect(() => () => { stop(); stopRecording(); !lesson && saveProject(projectRef.current) }, [])
  useEffect(() => { setBpm(project.bpm) }, [project.bpm])
  useEffect(() => {
    if (lesson) return // el avance de una clase no se guarda: se empieza de cero
    const t = setTimeout(() => saveProject(project), 300)
    return () => clearTimeout(t)
  }, [project])

  const finish = () => { modeRef.current = null; stop(); setBeat(null); setActive({}); setMode(null) }

  const start = async (m: Mode, repetir = loop) => {
    if (recCell) { setRecCell(null); stopRecording() }
    if (modeRef.current === m) { finish(); return }
    // si alguna celda aún no se ha ejecutado, se ejecuta antes de sonar
    for (const c of projectRef.current.cells) {
      if ((m === 'all' || c.id === m) && !resultsRef.current[c.id]) { lastCode.current[c.id] = claveDe(c); await runCell(c) }
    }
    const tracks = tracksFor(m, projectRef.current, resultsRef.current)
    if (tracks.length === 0) return
    marcar('sonar', m === 'all' ? 'todo' : 'celda')
    modeRef.current = m
    setMode(m)
    await play(tracks, projectRef.current.bpm, { onBeat: setBeat, onActive: setActive, onEnd: finish }, repetir)
  }

  const recordCell = async (c: Cell) => {
    finish()
    for (const o of projectRef.current.cells) if (!resultsRef.current[o.id]) { lastCode.current[o.id] = claveDe(o); await runCell(o) }
    const others = backing ? tracksFor('all', projectRef.current, resultsRef.current).filter((t) => t.id !== c.id) : []
    setTakes((t) => { const { [c.id]: _, ...rest } = t; return rest })
    setRecCell({ id: c.id, state: { phase: 'count', count: 1 } })
    await startRecording(projectRef.current.bpm, others, {
      onCountIn: (n) => setRecCell({ id: c.id, state: { phase: 'count', count: n } }),
      onStart: () => setRecCell({ id: c.id, state: { phase: 'rec' } }),
    }, projectRef.current.beatsPerBar ?? 4)
  }
  const stopRec = (c: Cell) => {
    const notes = stopRecording()
    setRecCell(null)
    setTakes((t) => ({ ...t, [c.id]: transcribe(notes, projectRef.current.bpm, instrumentOf(c.group)) }))
  }
  const appendTake = (c: Cell) => {
    const t = takes[c.id]
    if (!t) return
    setProject((p) => ({ ...p, cells: p.cells.map((x) => (x.id === c.id ? { ...x, code: x.code.replace(/\s+$/, '') + (x.code.trim() ? '\n\n' : '') + t.lines.join('\n') + '\n' } : x)) }))
    setTakes((o) => { const { [c.id]: _, ...rest } = o; return rest })
  }
  const toggleLoop = () => { setLoopState(!loop); setLoop(!loop) }
  const patchCell = (id: string, patch: Partial<Cell>) =>
    setProject((p) => ({ ...p, cells: p.cells.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
  const addCell = () =>
    setProject((p) => ({ ...p, cells: [...p.cells, newCell(group, p.cells.filter((c) => c.group === group).length + 1)] }))
  const deleteCell = (c: Cell) => {
    if (!window.confirm(`¿Eliminar la celda «${c.title}»?`)) return
    if (modeRef.current === c.id) finish()
    setProject((p) => ({ ...p, cells: p.cells.filter((x) => x.id !== c.id) }))
  }

  const tracksNow = mode ? tracksFor(mode, project, results) : []
  const localOf = (id: string) => {
    const t = tracksNow.find((x) => x.id === id)
    return t && beat !== null ? localBeat(t, beat) : null
  }
  const soundingPitches = project.cells
    .filter((c) => instrumentOf(c.group) === 'synth' && !c.oculta)
    .flatMap((c) => (active[c.id] ?? []).flatMap((e) => e.pitches))
  const soundingDrums = project.cells
    .filter((c) => instrumentOf(c.group) === 'drums')
    .flatMap((c) => (active[c.id] ?? []).flatMap((e) => e.pitches))
  // Revisión de las funciones del estudiante con entradas conocidas (actividades con `tests`)
  const taskNow = lesson?.steps[step].task
  const testCode = taskNow?.tests ? project.cells[taskNow.cell ?? 0]?.code ?? '' : ''
  useEffect(() => {
    const t = taskNow?.tests
    if (!t) { setTests({ state: 'none' }); return }
    setTests({ state: 'pending' })
    let cancelled = false
    const h = setTimeout(async () => {
      for (const x of t) {
        const r = await runProbe(testCode, x.expr, optsRef.current)
        if (cancelled) return
        if (!r.ok) {
          const e = r.error
          setTests({ state: 'fail', message: e?.type === 'NameError' ? `Todavía falta algo: ${e.message}` : `Al probar ${x.expr} hubo un error: ${e?.type}: ${e?.message}` })
          return
        }
        if (JSON.stringify(r.value) !== JSON.stringify(x.expect)) {
          if (r.value === null) { setTests({ state: 'fail', message: `${x.expr} no entregó nada: revisa que tu función tenga return.` }); return }
          setTests({ state: 'fail', message: x.hint ?? `${x.expr} debería dar ${JSON.stringify(x.expect)}, pero da ${JSON.stringify(r.value)}` })
          return
        }
      }
      if (!cancelled) setTests({ state: 'ok' })
    }, 600)
    return () => { cancelled = true; clearTimeout(h) }
  }, [step, testCode, optsKey])
  // Improvisar: se cuentan las notas de la escala que toca mientras suenan los acordes de fondo
  const [improv, setImprov] = useState<Improv>({ dentro: 0, fuera: 0 })
  const alTocar = (n: number) => {
    if (herramienta !== 'improvisar' || modeRef.current !== 'all') return
    const en = LA_MENOR.some((x) => x % 12 === n % 12)
    setImprov((i) => (en ? { ...i, dentro: i.dentro + 1 } : { ...i, fuera: i.fuera + 1 }))
  }
  // Tonalidades en que se escuchó la canción completa sin tocar el código (si el código cambia, se empieza de nuevo)
  const firma = project.cells.map((c) => c.code).join('\u0001')
  const [oidas, setOidas] = useState<{ firma: string; tonos: string[] }>({ firma: '', tonos: [] })
  useEffect(() => {
    if (herramienta !== 'tonalidades' || mode !== 'all') return
    const t = `${modulo.tonica}${modulo.tipo}`
    setOidas((o) => (o.firma !== firma ? { firma, tonos: [t] } : o.tonos.includes(t) ? o : { firma, tonos: [...o.tonos, t] }))
  }, [herramienta, mode, firma, modulo.tonica, modulo.tipo])
  const nTonos = oidas.firma === firma ? oidas.tonos.length : 0
  const agregarLinea = (g: Group, linea: string) => {
    const c = projectRef.current.cells.find((x) => x.group === g && !x.biblioteca)
    if (c) setProject((p) => ({ ...p, cells: p.cells.map((x) => (x.id === c.id ? { ...x, code: x.code.replace(/\s+$/, '') + '\n' + linea + '\n' } : x)) }))
  }
  // Pedales que funcionan: se prueba cada función de un parámetro con una melodía conocida
  const [nPedales, setNPedales] = useState(0)
  const c0 = project.cells[0], fs0 = c0 ? results[c0.id]?.funciones : undefined
  useEffect(() => {
    if (herramienta !== 'pedales' || !c0) return
    let vivo = true
    void Promise.all((fs0 ?? []).filter((f) => f.params.length === 1 && f.params[0].lista).map((f) => runLlamada(c0.code, `${f.name}([60, 62, 65])`, optsDe(c0)))).then((rs) => {
      if (vivo) setNPedales(rs.filter((r) => r.ok && Array.isArray(r.value) && r.value.length > 0 && r.value.every((n) => typeof n === 'number') && r.value.join() !== '60,62,65').length)
    })
    return () => { vivo = false }
  }, [herramienta, fs0])
  const taskCtx: TaskCtx = {
    pedales: nPedales,
    improvisadas: improv.dentro,
    tonalidades: nTonos,
    cells: project.cells.map((c) => {
      const r = results[c.id]
      return { group: c.group, title: c.title, code: c.code, beats: r?.totalBeats ?? 0, events: r?.events ?? [], output: r?.output ?? '', listas: r?.listas ?? [], startBar: c.startBar, muted: !!c.muted, ok: !!r && !r.error }
    }),
    tests,
  }
  const countOf = (g: Group) => project.cells.filter((c) => c.group === g && !c.oculta).length
  const groupCells = project.cells.filter((c) => c.group === group && !c.oculta).sort((a, b) => Number(!!a.biblioteca) - Number(!!b.biblioteca)) // «Mis funciones» va al final
  const plegable = (c: Cell) => !!c.biblioteca && project.cells.length > 1 // con más celdas, se puede plegar
  const [verFunciones, setVerFunciones] = useState(false)
  // en una clase, si la pestaña elegida quedó sin celdas (por ejemplo, al retroceder), se muestra la de la primera celda
  useEffect(() => {
    const vis = project.cells.filter((c) => !c.oculta && features.tabs.includes(c.group))
    if (lesson && vis.length && !vis.some((c) => c.group === group)) setGroup(vis[0].group)
  }, [step, project.cells.length])
  // Solo un instrumento responde al teclado del computador: el primer Laboratorio visible o, si no hay, el de abajo.
  // celda cuyo sonido e instrumento usa el instrumento de abajo: la última en que se trabajó (o la primera del grupo)
  const current = groupCells.find((c) => c.id === focusId) ?? groupCells[0]
  // escala que se marca en el piano (en todas las octavas; la tónica en rosa)
  const escalaHecha = (results[project.cells[0]?.id]?.listas?.find((l) => l.name === 'escala')?.values ?? []).filter((x): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= 127)
  const biblio = results[project.cells.find((c) => c.biblioteca)?.id ?? '']
  const marcada = herramienta === 'escala' || herramienta === 'improvisar' ? escalaHecha : herramienta === 'propio' ? biblio?.propio?.escala ?? [] : herramienta === 'grados' || herramienta === 'modulo' || herramienta === 'tonalidades' ? notasDelModulo(modulo) : []
  const [enPiano, setEnPiano] = useState<EnPiano>({ marcas: [], sonando: [] }) // lo que muestran las cajas, el laboratorio y los pedales
  const mostrar = (p: Partial<EnPiano>) => setEnPiano((o) => ({ ...o, ...p }))
  const exactas = herramienta === 'caja' || herramienta === 'laboratorio' || herramienta === 'pedales'
  const colorPiano = exactas ? (p: number) => (enPiano.marcas[0] === p ? 'rosa' : enPiano.marcas.includes(p) ? 'amarillo' : null) : marcada.length ? (p: number) => (p % 12 === marcada[0] % 12 ? 'rosa' : marcada.some((x) => x % 12 === p % 12) ? 'amarillo' : null) : undefined
  const activos = Object.values(active).flat()
  const labOwner = groupCells.find((c) => c.view === 'lab')?.id ?? null

  return (
    <CompasContext.Provider value={project.beatsPerBar ?? 4}>
    <div className="win app">
      <div className="ttl">{lesson ? lesson.activity : 'Programa una canción — prototipo'}</div>
      <div className="toolbar">
        <button className="btn" onClick={onMenu}>← Menú</button>
        <button data-hl="play-todo" className={`btn ${mode === 'all' ? 'on' : ''}`} onClick={() => void start('all')}>{mode === 'all' ? 'Detener todo' : 'Reproducir todo'}</button>
        <button className="btn" onClick={finish}>Detener</button>
        {features.loop && <button data-hl="loop" className={`btn ${loop ? 'on' : ''}`} aria-pressed={loop} onClick={toggleLoop}>Loop</button>}
        {features.tempo && <label>Tempo <TempoInput bpm={project.bpm} onChange={(bpm) => setProject((p) => ({ ...p, bpm }))} /> bpm</label>}
        {features.compas && <label>Compás <select className="sk" aria-label="Compás" value={project.beatsPerBar ?? 4} onChange={(e) => setProject((p) => ({ ...p, beatsPerBar: Number(e.target.value) }))}>{COMPASES.map((n) => <option key={n} value={n}>{n}/4</option>)}</select></label>}
        {features.views && <span className="seg" role="group" aria-label="Vista">
          <button className={`btn ${view === 'celdas' ? 'on' : ''}`} aria-pressed={view === 'celdas'} onClick={() => setView('celdas')}>Celdas</button>
          <button className={`btn ${view === 'arreglo' ? 'on' : ''}`} aria-pressed={view === 'arreglo'} onClick={() => setView('arreglo')}>Arreglo</button>
        </span>}
        <OfflineChip state={offline.state} retry={offline.retry} />
        {features.settings ? <button className="btn push" onClick={() => setShowSettings(true)}>Configuración</button> : <span className="push" />}
      </div>

      {view === 'arreglo' ? (
        <ArrangementView
          cells={project.cells} results={results} beat={mode === 'all' ? beat : null}
          playingId={mode !== null && mode !== 'all' ? mode : null}
          onChange={patchCell} onPlay={(id) => void start(id)}
        />
      ) : (
        <>
      <div className="tabs" role="tablist" aria-label="Grupos de celdas">
        {GROUPS.filter((g) => features.tabs.includes(g)).map((g) => (
          <button key={g} role="tab" aria-selected={group === g} className={`tab ${group === g ? 'sel' : ''}`} style={{ borderTopColor: group === g ? GROUP_COLOR[g] : undefined }} onClick={() => setGroup(g)}>
            <span className="swatch" style={{ background: GROUP_COLOR[g] }} />{GROUP_LABEL[g]} ({countOf(g)})
          </button>
        ))}
        {features.addCell && <button className="btn add" onClick={addCell}>+ Agregar celda de {GROUP_LABEL[group]}</button>}
      </div>

      <div className="panel win">
        {groupCells.length === 0 && <div className="empty">No hay celdas de {GROUP_LABEL[group]}. Usa «+ Agregar celda».</div>}
        {groupCells.map((c) => (
          plegable(c) && !verFunciones ? <button key={c.id} className="btn" aria-expanded={false} onClick={() => setVerFunciones(true)}>▸ Ver «{c.title}»{results[c.id]?.error ? ' (⚠ tiene un error)' : ''}</button> :
          <Fragment key={c.id}>{plegable(c) && <button className="btn plegar" aria-expanded onClick={() => setVerFunciones(false)}>▾ Ocultar «{c.title}»</button>}<CellView
            key={c.id} cell={c} result={results[c.id]} beat={localOf(c.id)} active={active[c.id] ?? []}
            showVars={settings.showVars} playing={mode === c.id}
            viz={vizResults[c.id]} unlocked={settings.unlocked} keyboard={c.id === labOwner}
            onChange={(patch) => patchCell(c.id, patch)} onPlay={() => void start(c.id)} onDelete={() => deleteCell(c)} onFocus={() => setFocusId(c.id)} features={features}
            recording={{
              rec: recCell?.id === c.id ? recCell.state : null, busy: recCell !== null, backing, take: takes[c.id] ?? null,
              onBacking: setBacking, onRecord: () => void recordCell(c), onStop: () => stopRec(c), onAppend: () => appendTake(c),
              onDiscard: () => setTakes((o) => { const { [c.id]: _, ...rest } = o; return rest }),
            }}
          /></Fragment>
        ))}
      </div>
        </>
      )}

      {herramienta === 'lista' && <ListaViva listas={results[current?.id ?? '']?.listas ?? []} active={activos} />}
      {herramienta === 'escala' && <EscalaViva escala={escalaHecha} />}
      {herramienta === 'improvisar' && <PanelImprovisar sonando={mode === 'all'} acorde={activos.find((e) => e.pitches.length > 2)?.name?.replace('_', ' ') ?? null} improv={improv} onToggle={() => { if (mode !== 'all') { setLoopState(true); setLoop(true) } void start('all', true) }} />}
      {(herramienta === 'grados' || herramienta === 'modulo' || herramienta === 'tonalidades') && <ModuloMusical
        modulo={modulo} editable={herramienta !== 'grados'} active={activos} onModulo={(m) => setProject((p) => ({ ...p, modulo: m }))}
        onNota={herramienta === 'modulo' && group === 'melodia' ? (l) => agregarLinea('melodia', l) : undefined}
        onAcorde={herramienta === 'modulo' && group === 'armonia' ? (l) => agregarLinea('armonia', l) : undefined}
        tonalidades={herramienta === 'tonalidades' ? nTonos : undefined} />}

      {(herramienta === 'caja' || herramienta === 'pedales') && project.cells[0] && (() => {
        const c = project.cells[0], r = results[c.id], P = herramienta === 'caja' ? Cajas : Pedalera
        return <P key={step} funciones={r?.funciones ?? []} listas={r?.listas ?? []} codigo={c.code} bpm={project.bpm} llamar={(e) => runLlamada(c.code, e, optsDe(c))} mostrar={mostrar} />
      })()}
      {herramienta === 'laboratorio' && <LaboratorioAcordes bpm={project.bpm} mostrar={mostrar} />}
      {herramienta === 'propio' && <ModuloMusical modulo={modulo} editable propio={biblio?.propio ?? null} active={activos} onModulo={(m) => setProject((p) => ({ ...p, modulo: m }))}
        onNota={group === 'melodia' && project.cells.some((c) => c.group === 'melodia' && !c.biblioteca) ? (l) => agregarLinea('melodia', l) : undefined}
        onAcorde={group === 'armonia' ? (l) => agregarLinea('armonia', l) : undefined} />}

      {view === 'celdas' && labOwner === null && (group === 'ritmo' || current) && features.instrument && <div className="piano-wrap">
        {group === 'ritmo' ? (
          <>
            <div className="piano-title">Batería — haz clic o usa el teclado del computador (número = sonido para play, letra = tecla)</div>
            {current && <label>Kit <select className="sk" aria-label="Kit de batería de abajo" value={current.kit} onChange={(e) => patchCell(current.id, { kit: e.target.value as Kit })}>{KITS.map((k) => <option key={k} value={k}>{KIT_LABEL[k]}</option>)}</select></label>}
            <DrumPads playing={soundingDrums} kit={current?.kit} />
          </>
        ) : (
          <>
            <div className="piano-title">
              {BOARD_LABEL[current!.board]} · {SOUND_LABEL[current!.sound]} (celda «{current!.title}») — haz clic o usa el teclado del computador (número = nota, letra = tecla)
            </div>
            <span className="seg" role="group" aria-label="Instrumento de abajo">
              {features.board && BOARDS.map((b) => <button key={b} className={`btn ${current!.board === b ? 'on' : ''}`} aria-pressed={current!.board === b} onClick={() => patchCell(current!.id, boardPatch(b))}>{BOARD_LABEL[b]}</button>)}
            </span>
            {features.guiaNotas && <>{' '}<NotesGuide /></>}
            {' '}{features.sound && <label>Sonido <select data-hl="sonido" className="sk" aria-label="Sonido del instrumento de abajo" value={current!.sound} onChange={(e) => patchCell(current!.id, { sound: e.target.value as Sound })}>{SOUNDS.filter((x) => features.sounds.includes(x)).map((x) => <option key={x} value={x}>{SOUND_LABEL[x]}</option>)}</select></label>}
            {current!.board === 'teclado'
              ? <Piano playing={exactas ? [...soundingPitches, ...enPiano.sonando] : soundingPitches} sound={current!.sound} colorOf={colorPiano} saltos={herramienta === 'escala' ? escalaHecha : herramienta === 'caja' && enPiano.marcas.length > 4 ? enPiano.marcas : undefined} onNote={alTocar} />
              : <Fretboard kind={current!.board} sound={current!.sound} playing={soundingPitches} />}
          </>
        )}
      </div>}
    {lesson && popup && <LessonPopup dudas={dudas} ctx={taskCtx} voice={settings.robotVoice} lesson={lesson} step={step} onStep={goStep} onClose={() => { setPopup(false); setTrabajando(false) }} onWork={() => { setPopup(false); setTrabajando(true) }} />}
    {lesson && !popup && !preguntando && <RobotCorner trabajando={trabajando} onClick={() => { if (trabajando) setPreguntando(true); else setPopup(true) }} />}
    {lesson && preguntando && <PreguntaDialog step={lesson.steps[step]} ctx={taskCtx} last={step === lesson.steps.length - 1}
      onDone={() => { setPreguntando(false); if (step < lesson.steps.length - 1) goStep(step + 1); setPopup(true) }}
      onDoubt={() => { setPreguntando(false); setDudas(true); setPopup(true) }}
      onBack={() => setPreguntando(false)} />}
    {showSettings && <SettingsDialog settings={settings} onChange={updateSettings} onClose={() => setShowSettings(false)} />}
    </div>
    </CompasContext.Provider>
  )
}

type Pantalla = { kind: 'menu' } | { kind: 'editor' } | { kind: 'libre' } | { kind: 'clase'; n: number }

export default function App() {
  const { settings, update: updateSettings } = useSettings()
  useEffect(() => { applyFonts(settings.uiFont, settings.codeFont, settings.textColor) }, [settings.uiFont, settings.codeFont, settings.textColor])
  const [pantalla, setPantalla] = useState<Pantalla>({ kind: 'menu' })
  const menu = () => setPantalla({ kind: 'menu' })
  const [ajustes, setAjustes] = useState(false)
  const leccion = useMemo(() => (pantalla.kind === 'clase' && LESSONS[pantalla.n] ? withEdits(LESSONS[pantalla.n]) : null), [pantalla])
  if (pantalla.kind === 'libre') return <Workspace onMenu={menu} settings={settings} updateSettings={updateSettings} />
  if (pantalla.kind === 'editor') return <GuionEditor onBack={menu} borrador={settings.borrador} />
  if (pantalla.kind === 'clase' && LESSONS[pantalla.n] && (settings.borrador || !BORRADORES.includes(pantalla.n))) return <Workspace key={pantalla.n} lesson={leccion!} onMenu={menu} settings={settings} updateSettings={updateSettings} />
  if (pantalla.kind === 'clase') return <ClaseEnProceso n={pantalla.n} onBack={menu} />
  return <>
    <StartMenu borradores={settings.borrador ? BORRADORES : []} onClase={(n) => setPantalla({ kind: 'clase', n })} onLibre={() => setPantalla({ kind: 'libre' })} onSettings={() => setAjustes(true)} onEditor={settings.guionEditor ? () => setPantalla({ kind: 'editor' }) : undefined} />
    {ajustes && <SettingsDialog settings={settings} onChange={updateSettings} onClose={() => setAjustes(false)} />}
  </>
}

/** Campo de tempo que se puede escribir con el teclado: acepta cualquier texto mientras se escribe y ajusta a 40–240 al salir. */
function TempoInput({ bpm, onChange }: { bpm: number; onChange: (n: number) => void }) {
  const [txt, setTxt] = useState<string | null>(null)
  const commit = (t: string) => { const n = Number(t); if (t !== '' && Number.isFinite(n) && n >= 40 && n <= 240) onChange(Math.round(n)) }
  return (
    <input className="sk num" type="number" min={40} max={240} aria-label="Tempo en bpm" value={txt ?? bpm}
      onChange={(e) => { setTxt(e.target.value); commit(e.target.value) }}
      onBlur={() => { const n = Number(txt); if (txt !== null) onChange(txt === '' || !Number.isFinite(n) ? bpm : Math.max(40, Math.min(240, Math.round(n)))); setTxt(null) }}
      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} />
  )
}
