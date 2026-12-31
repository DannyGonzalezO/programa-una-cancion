import { useEffect, useState } from 'react'
import type { Lista, NoteEvent, Propio } from '../engine/types'
import { noteOff, noteOn } from '../engine/sequencer'
import type { Modulo } from '../project/types'
import { NOMBRES, acordesDelModulo, notasDelModulo } from '../course/escalas'
import { marcar } from '../course/pruebas'

const nombre = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 127 ? NOMBRES[n % 12] : '')

/** Toca unas notas un momento (al hacer clic en una nota o un acorde del panel). */
export function tocarNotas(pitches: number[], ms = 700) {
  for (const p of pitches) {
    void noteOn(p, 'piano')
    setTimeout(() => noteOff(p, 'piano'), ms)
  }
}

/** Las listas del código, casilla por casilla; se destaca el elemento que está sonando. */
export function ListaViva({ listas, active }: { listas: Lista[]; active: NoteEvent[] }) {
  const ver = listas.filter((l) => l.values.length > 0 || listas.length === 1).slice(0, 4)
  const suena = (l: string, i: number) => active.some((e) => e.src?.some((s) => s.list === l && s.index === i))
  return (
    <section className="win herramienta" aria-label="Tus listas">
      <div className="herr-ttl">Tus listas <span className="muted">— el número de arriba es el índice, y parte desde 0</span></div>
      {ver.length === 0 && <div className="muted">Cuando tu código tenga una lista, la verás aquí.</div>}
      {ver.map((l) => (
        <div key={l.name} className="lista">
          <code className="lista-nombre">{l.name}</code>
          <ol>
            {l.values.map((v, i) => (
              <li key={i} className={suena(l.name, i) ? 'on' : ''}>
                <span className="idx">{i}</span><b>{Array.isArray(v) ? `[${v.join(', ')}]` : String(v)}</b>
              </li>
            ))}
            {l.values.length === 0 && <li className="muted">vacía</li>}
          </ol>
        </div>
      ))}
    </section>
  )
}

/** Resumen de la escala que se arma a mano (los saltos se dibujan sobre el piano). */
export function EscalaViva({ escala }: { escala: number[] }) {
  return (
    <section className="win herramienta" aria-label="Tu escala">
      <div className="herr-ttl">Tu escala: {escala.length} {escala.length === 1 ? 'nota' : 'notas'} <span className="muted">— ½T = 1 tecla, T = 2 teclas. Mira los saltos sobre el piano.</span></div>
      <div className="lista"><ol>{escala.map((n, i) => <li key={i} className={i === 0 ? 'tonica' : ''}><span className="idx">{nombre(n)}</span><b>{n}</b></li>)}</ol></div>
    </section>
  )
}

export interface Improv { dentro: number; fuera: number }
export const META_IMPROV = 12

export function PanelImprovisar({ sonando, acorde, improv, onToggle }: { sonando: boolean; acorde: string | null; improv: Improv; onToggle: () => void }) {
  return (
    <section className="win herramienta" aria-label="Acordes de fondo">
      <div className="herr-ttl">Acordes de fondo</div>
      <div className="herr-fila">
        <button className={`btn ${sonando ? 'on' : ''}`} data-hl="fondo" onClick={onToggle}>{sonando ? 'Detener acordes' : '▶ Tocar acordes de fondo'}</button>
        <span className="acorde-ahora">{sonando && acorde ? <>Suena: <b>{acorde}</b></> : 'Se repiten hasta que los detengas'}</span>
        <span>Notas de la escala: <b>{Math.min(improv.dentro, META_IMPROV)}</b> de {META_IMPROV}{improv.fuera > 0 && <span className="muted"> · fuera de la escala: {improv.fuera}</span>}</span>
      </div>
    </section>
  )
}

interface ModuloProps {
  modulo: Modulo
  editable: boolean // se puede cambiar la tonalidad
  active: NoteEvent[]
  onModulo: (m: Modulo) => void
  onNota?: (linea: string) => void // agrega la línea a la celda de melodía
  onAcorde?: (linea: string) => void // agrega la línea a la celda de acordes
  propio?: Propio | null // clase 5: lo que entregan las funciones del estudiante (null = todavía nada)
  tonalidades?: number // cuántas tonalidades ha escuchado con el mismo código
}

/** Módulo musical: eliges la escala; da notas por índice y acordes por número romano. */
export function ModuloMusical({ modulo, editable, active, onModulo, onNota, onAcorde, tonalidades, propio }: ModuloProps) {
  const [tocados, setTocados] = useState<Set<number>>(new Set())
  useEffect(() => { if (tocados.size >= 3) marcar('acordes') }, [tocados])
  const suyo = propio !== undefined // módulo hecho con sus propias funciones: se muestra exactamente lo que entregan
  const L = suyo ? 'mi_escala' : 'escala', A = suyo ? 'mi_acorde' : 'acorde'
  const notas = suyo ? propio?.escala ?? null : notasDelModulo(modulo)
  const fijos = acordesDelModulo(modulo)
  const acordes = !suyo ? fijos : propio?.acordes ? fijos.map((a, i) => ({ ...a, notas: propio.acordes![i] })) : null
  const suenaNota = (i: number) => active.some((e) => e.src?.some((s) => s.list === L && s.index === i))
  return (
    <section className="win herramienta modulo" aria-label="Módulo musical">
      <div className="herr-ttl">{suyo ? <>Tu módulo musical <span className="muted">— funciona con tus funciones escala y acorde</span></> : 'Módulo musical'}</div>
      <div className="herr-fila">
        <label>Nota de inicio <select className="sk" aria-label="Nota de inicio" data-hl="tonalidad" disabled={!editable} value={modulo.tonica} onChange={(e) => onModulo({ ...modulo, tonica: Number(e.target.value) })}>{NOMBRES.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
        <span className="seg" role="group" aria-label="Tipo de escala">
          {(['mayor', 'menor'] as const).map((t) => <button key={t} className={`btn ${modulo.tipo === t ? 'on' : ''}`} aria-pressed={modulo.tipo === t} disabled={!editable && modulo.tipo !== t} onClick={() => editable && onModulo({ ...modulo, tipo: t })}>{t === 'mayor' ? 'Mayor' : 'Menor'}</button>)}
        </span>
        <b>{NOMBRES[modulo.tonica]} {modulo.tipo}</b>
        {tonalidades !== undefined && <span>Tonalidades escuchadas con el mismo código: <b>{tonalidades}</b></span>}
      </div>
      {suyo && !notas && <div className="mod-apagado">🔌 Notas apagadas: {propio?.errorEscala ?? 'se encienden con tu función escala(fundamental, tipo)'}</div>}
      {(onNota || suyo) && notas && <>
        <div className="muted">Notas: haz clic para escuchar una{onNota ? ' y agregarla a tu melodía' : ''}</div>
        <div className="mod-notas">
          {notas.map((n, i) => (
            <button key={i} className={`mod-nota ${i % 7 === 0 ? 'tonica' : ''} ${suenaNota(i) ? 'on' : ''}`} aria-label={`${L}[${i}], ${NOMBRES[n % 12]}`} onClick={() => { tocarNotas([n], 400); onNota?.(`play(${L}[${i}], 1)`) }}><code>[{i}]</code>{NOMBRES[n % 12]}</button>
          ))}
        </div>
      </>}
      {suyo && !acordes && <div className="mod-apagado">🔌 Acordes apagados: {propio?.errorAcorde ?? 'se encienden con tu función acorde(fundamental, tipo)'}</div>}
      {acordes && <><div className="muted">Acordes: haz clic para escuchar uno{onAcorde ? ' y agregarlo a tu progresión' : ''} · <span className="ley mayor">mayor</span> <span className="ley menor">menor</span> <span className="ley dis">disminuido</span></div>
      <div className="mod-acordes">
        {acordes.map((a, i) => (
          <button key={i} className={`mod-acorde ${a.tipo} ${active.some((e) => e.name === a.grado && e.pitches.length === 3) ? 'on' : ''}`} aria-label={`Acorde ${a.grado}, ${a.nombre}`} onClick={() => { tocarNotas(a.notas); setTocados((s) => new Set(s).add(i)); onAcorde?.(`play(${A}("${a.grado}"), 4)`) }}><b>{a.grado}</b><span>{a.nombre}</span></button>
        ))}
      </div></>}
    </section>
  )
}
