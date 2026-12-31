import { useEffect, useRef, useState } from 'react'
import { noteOff, noteOn } from '../engine/sequencer'
import type { Funcion, Lista, LlamadaResult, NoteEvent } from '../engine/types'
import { NOMBRES } from '../course/escalas'
import { marcar } from '../course/pruebas'

/** Lo que un panel muestra sobre el piano: notas marcadas y notas que suenan ahora. */
export interface EnPiano { marcas: number[]; sonando: number[] }
type Mostrar = (p: Partial<EnPiano>) => void
type Llamar = (expr: string) => Promise<LlamadaResult>

const esLista = (v: unknown): v is number[] => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'number' && Number.isInteger(x))
const esNota = (n: number) => n >= 0 && n <= 127
const signos = (v: unknown) => (Array.isArray(v) ? `[${v.join(', ')}]` : String(v))

/** Toca una serie de eventos fuera del reproductor; al volver a tocar o al salir, corta lo anterior. */
function useTocador(bpm: number, mostrar: Mostrar) {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const vivas = useRef(new Set<number>())
  const m = useRef(mostrar)
  m.current = mostrar
  const parar = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    vivas.current.forEach((n) => noteOff(n, 'piano'))
    vivas.current.clear()
    m.current({ sonando: [] })
  }
  useEffect(() => () => { parar(); m.current({ marcas: [], sonando: [] }) }, [])
  return (eventos: Pick<NoteEvent, 'pitches' | 'start' | 'duration'>[]) => {
    parar()
    const ms = 60000 / bpm
    for (const e of eventos.slice(0, 200)) {
      const ps = e.pitches.filter(esNota)
      timers.current.push(setTimeout(() => { ps.forEach((n) => { vivas.current.add(n); void noteOn(n, 'piano') }); m.current({ sonando: [...vivas.current] }) }, e.start * ms))
      timers.current.push(setTimeout(() => { ps.forEach((n) => { vivas.current.delete(n); noteOff(n, 'piano') }); m.current({ sonando: [...vivas.current] }) }, (e.start + e.duration * 0.92) * ms))
    }
  }
}
/** Una lista corta suena como acorde; una larga (una escala, una melodía), nota por nota. */
const comoSuena = (v: unknown, seguidas = false) => (esLista(v) ? (v.length > 4 || seguidas ? v.map((n, i) => ({ pitches: [n], start: i * 0.5, duration: 0.5 })) : [{ pitches: v, start: 0, duration: 2 }]) : typeof v === 'number' && Number.isInteger(v) ? [{ pitches: [v], start: 0, duration: 1 }] : [])

interface MaqProps { funciones: Funcion[]; listas: Lista[]; codigo: string; bpm: number; llamar: Llamar; mostrar: Mostrar }

/** Cada función del estudiante, como una máquina con una perilla por parámetro. */
export function Maquinas(p: MaqProps) {
  return (
    <section className="win herramienta" aria-label="Tus máquinas">
      <div className="herr-ttl">Tus máquinas <span className="muted">— cada función que defines con def aparece aquí</span></div>
      {p.funciones.length === 0 && <div className="muted">Todavía no hay ninguna función en tu código.</div>}
      {[...p.funciones].reverse().slice(0, 4).map((f) => <Maquina key={f.name} f={f} {...p} />)}
    </section>
  )
}

const ENTEROS_CHICOS = /dur|tiempo|vec|rep|cant/i
function Maquina({ f, listas, codigo, bpm, llamar, mostrar }: { f: Funcion } & MaqProps) {
  const planas = listas.filter((l) => esLista(l.values)).map((l) => l.name)
  const propias = planas.filter((n) => n.startsWith(`${f.name}_`)) // acorde → acorde_mayor, acorde_menor…
  const opciones = propias.length ? propias : planas
  const [vals, setVals] = useState<Record<string, number | string>>({})
  const [r, setR] = useState<LlamadaResult | null>(null)
  const tocar = useTocador(bpm, mostrar)
  const turno = useRef(0)
  const valor = (q: Funcion['params'][number], v = vals) => {
    if (q.lista) return opciones.includes(String(v[q.name])) ? String(v[q.name]) : opciones[0] ?? '[]'
    return Number(v[q.name] ?? (ENTEROS_CHICOS.test(q.name) ? 1 : 60))
  }
  useEffect(() => { setR(null) }, [codigo])
  const usar = async (v = vals) => {
    const t = ++turno.current
    marcar('maquina')
    const res = await llamar(`${f.name}(${f.params.map((q) => valor(q, v)).join(', ')})`)
    if (t !== turno.current) return // ya movió la perilla otra vez
    setR(res)
    mostrar({ marcas: esLista(res.value) ? res.value.filter(esNota) : typeof res.value === 'number' ? [res.value] : [] })
    tocar(res.events.length ? res.events : comoSuena(res.value))
  }
  const cambiar = (k: string, x: number | string) => { const v = { ...vals, [k]: x }; setVals(v); void usar(v) }
  return (
    <div className="maquina">
      <div className="maq-nombre"><code>{f.name}</code></div>
      <div className="maq-perillas">
        {f.params.length === 0 && <span className="muted">Sin perillas: siempre hace lo mismo</span>}
        {f.params.map((q) => {
          const id = `maq-${f.name}-${q.name}`, v = valor(q), chico = ENTEROS_CHICOS.test(q.name)
          return (
            <label key={q.name} htmlFor={id}>{q.name}
              {q.lista
                ? <select id={id} className="sk" value={String(v)} onChange={(e) => cambiar(q.name, e.target.value)}>{opciones.length === 0 && <option>[]</option>}{opciones.map((o) => <option key={o}>{o}</option>)}</select>
                : <span className="perilla"><input id={id} type="range" min={chico ? 1 : 48} max={chico ? 8 : 72} step={1} value={Number(v)} onChange={(e) => cambiar(q.name, Number(e.target.value))} /><b>{v}</b>{!chico && <span className="muted">{NOMBRES[Number(v) % 12]}</span>}</span>}
            </label>
          )
        })}
      </div>
      <button className="btn" data-hl="maquina" onClick={() => void usar()}>▶ Usar máquina</button>
      <div className="maq-salida" aria-live="polite">
        {!r ? <span className="muted">Entrega: ¿?</span>
          : !r.ok ? <span className="maq-mal">La máquina se trabó: {r.error?.message}</span>
            : <>
              {r.events.length > 0 && <span>♪ Tocó {r.events.length} {r.events.length === 1 ? 'nota' : 'notas'}. </span>}
              {r.nada ? <span className={r.events.length ? 'muted' : 'maq-mal'}>{r.events.length ? 'No entrega ningún valor.' : 'No entregó nada: ¿le falta el return?'}</span> : <span>Entrega: <code>{signos(r.value)}</code></span>}
            </>}
      </div>
    </div>
  )
}

const MISTERIOS = [
  { id: 'acorde_mayor', pista: 'Alegre y firme', d: [4, 7] },
  { id: 'acorde_menor', pista: 'Triste y serio', d: [3, 7] },
  { id: 'acorde_dis', pista: 'Tenso, como de película de miedo', d: [3, 6] },
]
/** Laboratorio de acordes: descubrir de oído las distancias de cada tipo con dos perillas. */
export function LaboratorioAcordes({ bpm, mostrar }: { bpm: number; mostrar: Mostrar }) {
  const [base, setBase] = useState(60)
  const [d, setD] = useState([2, 9])
  const [sel, setSel] = useState(0)
  const [hallados, setHallados] = useState<string[]>([])
  const tocar = useTocador(bpm, mostrar)
  const mio = (b = base, x = d) => {
    const n = [b, b + x[0], b + x[1]]
    mostrar({ marcas: n })
    tocar([{ pitches: n, start: 0, duration: 2 }])
    const m = MISTERIOS.find((q) => q.d[0] === x[0] && q.d[1] === x[1])
    if (m && !hallados.includes(m.id)) setHallados((h) => [...h, m.id])
    marcar('laboratorio')
  }
  const mover = (i: number, v: number) => { const x = d.map((o, k) => (k === i ? v : o)); setD(x); mio(base, x) }
  const calzan = MISTERIOS[sel].d.filter((v, i) => v === d[i]).length
  return (
    <section className="win herramienta" aria-label="Laboratorio de acordes">
      <div className="herr-ttl">Laboratorio de acordes <span className="muted">— escucha un acorde misterioso y mueve las perillas hasta que el tuyo suene igual</span></div>
      <div className="lab-acordes">
        <div className="misterios">
          {MISTERIOS.map((m, i) => (
            <button key={m.id} className={`btn ${sel === i ? 'on' : ''}`} aria-pressed={sel === i} onClick={() => { setSel(i); tocar([{ pitches: [base, base + m.d[0], base + m.d[1]], start: 0, duration: 2 }].map((e) => e)) }}>
              ▶ Misterio {i + 1}: {m.pista}{hallados.includes(m.id) && <b> ✔ [0, {m.d.join(', ')}]</b>}
            </button>
          ))}
        </div>
        <div className="maq-perillas">
          <label>fundamental <span className="perilla"><input type="range" aria-label="Fundamental" min={48} max={72} value={base} onChange={(e) => { setBase(Number(e.target.value)); mio(Number(e.target.value)) }} /><b>{base}</b><span className="muted">{NOMBRES[base % 12]}</span></span></label>
          <label>segunda nota <span className="perilla"><input type="range" aria-label="Distancia de la segunda nota" min={1} max={5} value={d[0]} onChange={(e) => mover(0, Number(e.target.value))} /><b>+{d[0]}</b></span></label>
          <label>tercera nota <span className="perilla"><input type="range" aria-label="Distancia de la tercera nota" min={6} max={11} value={d[1]} onChange={(e) => mover(1, Number(e.target.value))} /><b>+{d[1]}</b></span></label>
          <button className="btn" onClick={() => mio()}>▶ Escuchar el mío</button>
        </div>
      </div>
      <div aria-live="polite">{calzan === 2 ? <b>¡Es el misterio {sel + 1}! Sus distancias son [0, {d.join(', ')}]. Anótalas en tu código.</b> : <>Comparado con el misterio {sel + 1}: <b>{calzan} de 2</b> perillas en su lugar.</>}</div>
    </section>
  )
}

/** Pedalera: las funciones que reciben una melodía y entregan otra, encadenadas como pedales de guitarra. */
export function Pedalera({ funciones, listas, codigo, bpm, llamar, mostrar }: MaqProps) {
  const pedales = funciones.filter((f) => f.params.length === 1 && f.params[0].lista)
  const melodia = listas.find((l) => l.name === 'melodia')?.values
  const [puestos, setPuestos] = useState<string[]>([]) // en el orden en que se encendieron
  const [r, setR] = useState<LlamadaResult | null>(null)
  const tocar = useTocador(bpm, mostrar)
  const turno = useRef(0)
  const activos = puestos.filter((n) => pedales.some((f) => f.name === n))
  const expr = activos.reduce((e, n) => `${n}(${e})`, 'melodia')
  const probar = async (e: string, sonar: boolean) => {
    const t = ++turno.current
    const res = await llamar(e)
    if (t !== turno.current) return
    setR(res)
    if (!sonar) return
    if (res.ok && e !== 'melodia') marcar('pedales')
    mostrar({ marcas: [] })
    tocar(comoSuena(res.value, true))
  }
  useEffect(() => { if (melodia) void probar(expr, false) }, [codigo, expr, !!melodia])
  return (
    <section className="win herramienta" aria-label="Pedalera">
      <div className="herr-ttl">Pedalera <span className="muted">— cada función que recibe una melodía y entrega otra es un pedal; se aplican en el orden en que los enciendes</span></div>
      {!melodia && <div className="muted">Necesitas una lista llamada melodia.</div>}
      <div className="herr-fila">
        {pedales.map((f) => {
          const k = activos.indexOf(f.name)
          return <button key={f.name} className={`pedal ${k >= 0 ? 'on' : ''}`} aria-pressed={k >= 0} onClick={() => setPuestos(k >= 0 ? activos.filter((n) => n !== f.name) : [...activos, f.name])}><span className="led" aria-hidden="true" />{f.name}<small>{k >= 0 ? `encendido (${k + 1}º)` : 'apagado'}</small></button>
        })}
        {pedales.length === 0 && <span className="muted">Todavía no hay pedales en tu código.</span>}
        <button className="btn" data-hl="pedales" disabled={!melodia} onClick={() => void probar(expr, true)}>▶ Tocar</button>
      </div>
      <div aria-live="polite"><code>{expr}</code> → {!r ? '…' : !r.ok ? <span className="maq-mal">{r.error?.message}</span> : r.nada ? <span className="maq-mal">no entregó nada: ¿le falta el return?</span> : <code>{signos(r.value)}</code>}</div>
    </section>
  )
}
