import { useEffect, useMemo, useRef, useState } from 'react'
import { FEATURE_LABEL, type Features } from '../course/features'
import type { Focus, Lesson } from '../course/lessons'
import type { LessonStep, TaskCtx } from '../course/kit'
import { blip } from '../engine/voice'
import { Robot } from './Robot'
import { parseRich, renderRich } from './rich'
import { faltan, PRUEBA_HECHO, PRUEBA_SELECTOR, PRUEBA_TEXTO, usePruebas } from '../course/pruebas'
import { ACOMPANANTES } from '../course/robot'

const CHAR_MS = 20 // velocidad con que aparece el texto

/** El texto aparece letra a letra; con `voice` suena una sílaba cada 3 letras. */
function useTypewriter(text: string, voice: boolean) {
  const [n, setN] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    const instant = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (instant) { setN(text.length); return }
    setN(0)
    let i = 0
    let letters = 0
    const t = setInterval(() => {
      i++
      setN(i)
      const c = text[i - 1]
      if (c && /[\p{L}\p{N}]/u.test(c)) {
        letters++
        if (voice && letters % 3 === 1) blip() // una «sílaba» al empezar cada palabra y luego cada 3 letras
      } else letters = 0
      if (i >= text.length) clearInterval(t)
    }, CHAR_MS)
    timer.current = t
    return () => clearInterval(t)
  }, [text, voice])
  return { shown: text.slice(0, n), rest: text.slice(n), done: n >= text.length, skip: () => { if (timer.current) clearInterval(timer.current); setN(text.length) } }
}

const SELECTOR: Record<Focus, string> = {
  codigo: '.cell .toolbar .btn, .editor', // el código y, si está, el botón «Reproducir celda»
  'piano-roll': '.roll',
  instrumento: '.piano-wrap',
  reproducir: '.toolbar',
  nombre: '.ttl',
  'celda-barra': '.cell .toolbar',
  herramienta: '.herramienta',
}

/** Qué se destaca (con un contorno que pulsa) cuando un paso desbloquea cada función. */
const UNLOCK_SELECTOR: Partial<Record<keyof Features, string>> = {
  loop: '[data-hl="loop"]',
  guiaNotas: '[data-hl="guia"]',
  sound: '[data-hl="sonido"]',
  mute: '[data-hl="mute"]',
  lineCount: '.line-count',
}

/** Oscurece todo menos la parte destacada, que sigue usable. */
function Spotlight({ focus }: { focus: Focus }) {
  const [r, setR] = useState<DOMRect | null>(null)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const els = SELECTOR[focus].split(',').map((q) => document.querySelector(q.trim())).filter((x): x is Element => !!x)
      els[els.length - 1]?.scrollIntoView?.({ block: 'nearest' })
      const rs = els.map((e) => e.getBoundingClientRect())
      const b = rs.length ? new DOMRect(Math.min(...rs.map((x) => x.left)), Math.min(...rs.map((x) => x.top)), Math.max(...rs.map((x) => x.right)) - Math.min(...rs.map((x) => x.left)), Math.max(...rs.map((x) => x.bottom)) - Math.min(...rs.map((x) => x.top))) : null
      setR((p) => (p && b && p.x === b.x && p.y === b.y && p.width === b.width && p.height === b.height ? p : b))
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [focus])
  if (!r) return null
  return <div className="spot" aria-hidden="true" style={{ left: r.x - 6, top: r.y - 6, width: r.width + 12, height: r.height + 12 }} />
}

interface PopupProps {
  voice: boolean
  onWork: () => void // el alumno empieza la actividad: la ventana se esconde y el robot queda esperando
  dudas: boolean // el estudiante tiene dudas: se repite el enunciado y se pide levantar la mano
  ctx: TaskCtx // las celdas del estudiante y lo que sonó (para revisar las actividades)
  lesson: Lesson
  step: number
  onStep: (n: number) => void
  onClose: () => void
}

/** Ventana con las explicaciones del robot; se avanza y retrocede con las flechas. */
/** ¿Se cumplió la actividad? Y qué mensaje mostrar mientras tanto. */
export function taskStatus(task: NonNullable<LessonStep['task']>, ctx: TaskCtx) {
  const code = ctx.cells[task.cell ?? 0]?.code ?? ''
  const checked = task.check ? task.check(code, ctx) : true
  const tested = !task.tests || ctx.tests.state === 'ok'
  const goal = typeof task.goal === 'function' ? task.goal(code, ctx) : task.goal
  const hint = checked && task.tests && ctx.tests.state === 'fail' ? ctx.tests.message : !checked ? task.hint?.(ctx) : undefined
  return { ok: checked && tested, goal, hint }
}

export function LessonPopup({ lesson, step, onStep, onClose, voice, ctx, dudas, onWork }: PopupProps) {
  const total = lesson.steps.length
  const s = lesson.steps[step]
  const spoken = (s.task ? `${s.text}\nPresióname si tienes dudas o si ya terminaste.` : s.text) + (dudas ? '\n\nSi algo no te queda claro, ¡levanta la mano y pide ayuda!' : '')
  const rich = useMemo(() => parseRich(spoken), [spoken])
  const tw = useTypewriter(rich.plain, voice)
  const last = step === total - 1
  usePruebas()
  const pendientes = faltan(lesson.n, step, s.probar)
  const [avisado, setAvisado] = useState(false) // ya se le avisó que no ha hecho la prueba
  useEffect(() => { setAvisado(false) }, [step])
  const go = (d: number) => {
    const n = step + d
    if (n < 0) return
    if (d > 0 && pendientes.length > 0 && !avisado) { setAvisado(true); return } // primero se avisa; si insiste, sigue
    if (n >= total) { onClose(); return }
    if (d > 0 && s.task) { onWork(); return } // en una actividad, «siguiente» significa «a trabajar»
    onStep(n)
  }
  // destacar lo que se desbloquea y lo que hay que probar
  const sels = [
    ...(s.unlock ? (Object.keys(s.unlock) as (keyof Features)[]).filter((k) => s.unlock![k] && UNLOCK_SELECTOR[k]).map((k) => UNLOCK_SELECTOR[k]!) : []),
    ...pendientes.map((p) => PRUEBA_SELECTOR[p]),
  ].join(',')
  useEffect(() => {
    if (!sels) return
    const els = Array.from(document.querySelectorAll(sels))
    els.forEach((e) => e.classList.add('hl-pulse'))
    return () => els.forEach((e) => e.classList.remove('hl-pulse'))
  }, [sels, step])
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const t = e.target
      if (t instanceof HTMLElement && ['TEXTAREA', 'INPUT', 'SELECT'].includes(t.tagName)) return // escribiendo en la celda: las flechas son del cursor
      if (e.code === 'ArrowRight') go(1)
      else if (e.code === 'ArrowLeft') go(-1)
      else if (e.code === 'Escape') onClose()
    }
    window.addEventListener('keydown', kd)
    return () => window.removeEventListener('keydown', kd)
  })
  const unlocked = s.unlock ? (Object.keys(s.unlock) as (keyof Features)[]).filter((k) => k !== 'tabs' && s.unlock![k] && !lesson.base[k] && !lesson.steps.slice(0, step).some((x) => x.unlock?.[k])).map((k) => FEATURE_LABEL[k as keyof typeof FEATURE_LABEL]).filter((x): x is string => !!x) : []
  const focus = s.focus
  const [below, setBelow] = useState(false) // la ventana va abajo si lo destacado está arriba
  useEffect(() => {
    if (!focus) return
    const r = document.querySelector(SELECTOR[focus])?.getBoundingClientRect()
    setBelow(!!r && r.top + r.height / 2 < window.innerHeight / 2)
  }, [focus, step])
  return (
    <>
    {focus && <Spotlight focus={focus} />}
    <div className={`dialog-backdrop ${focus ? `tour ${below ? 'tour-bottom' : 'tour-top'}` : ''}`}>
      <section className="win dialog lesson-pop" role="dialog" aria-label={`Instrucciones: ${lesson.name}`}>
        <div className="ttl cell-ttl"><span className="grow">{lesson.name}</span><button className="cb" aria-label="Cerrar instrucciones" onClick={onClose}>×</button></div>
        <div className="lesson-body">
          <div className="lesson-bot"><Robot size={focus ? 70 : 110} gif={s.robotGif} />{s.imagen && <img className="lesson-img" src={`${import.meta.env.BASE_URL}robot/${s.imagen}`} height={focus ? 90 : 130} alt={ACOMPANANTES.find((a) => a.archivo === s.imagen)?.nombre ?? ''} />}</div>
          <div className="lesson-text">
            <h2>{s.title}</h2>
            <p onClick={tw.skip} title={tw.done ? undefined : 'Clic para ver todo el texto'}>{renderRich(rich.plain, rich.marks, 0, tw.shown.length)}<span style={{ visibility: 'hidden' }}>{renderRich(rich.plain, rich.marks, tw.shown.length, rich.plain.length)}</span></p>
            {s.task && (() => { const t = taskStatus(s.task!, ctx); return (<>
              <p className={`lesson-task ${t.ok ? 'ok' : ''}`} role="status">{t.ok ? '✔ ¡Lo lograste!' : `🎯 Actividad: ${t.goal}`}</p>
              {!t.ok && t.hint && <p className="lesson-hint" role="status">💡 {t.hint}</p>}
            </>) })()}
            {s.probar && s.probar.length > 0 && tw.done && (pendientes.length === 0
              ? <p className="lesson-task ok" role="status">✔ ¡Lo probaste!</p>
              : <p className={`lesson-try ${avisado ? 'warn' : ''}`} role="status">{avisado ? '⚠ Todavía no has ' : '👉 Prueba: '}{avisado ? pendientes.map((x) => PRUEBA_HECHO[x]).join(' ni ') : pendientes.map((x) => PRUEBA_TEXTO[x]).join(' y ')}{avisado ? '. Hazlo antes de seguir, o presiona ▶ otra vez para continuar igual.' : '.'}</p>)}
            {tw.done && unlocked.length > 0 && <p className="lesson-unlock" role="status">🔓 Desbloqueaste: {unlocked.join(', ')}.</p>}
          </div>
        </div>
        <div className="lesson-nav">
          <button className="btn" aria-label="Paso anterior" disabled={step === 0} onClick={() => go(-1)}>◀</button>
          <span aria-live="polite">Paso {step + 1} de {total}</span>
          <button className="btn on" aria-label={last ? 'Terminar' : s.task ? 'Empezar la actividad' : 'Paso siguiente'} onClick={() => go(1)}>{last ? 'Cerrar ✔' : s.task ? '¡A trabajar! ▶' : '▶'}</button>
        </div>
      </section>
    </div>
    </>
  )
}

/** El robot en una esquina; al hacerle clic vuelve a aparecer la ventana con las instrucciones. */
export function RobotCorner({ onClick, trabajando }: { onClick: () => void; trabajando: boolean }) {
  return (
    <button className="bot-corner" onClick={onClick} aria-label={trabajando ? 'Tengo dudas o terminé la actividad' : 'Guía y ayuda del robot'} title={trabajando ? 'Presióname si tienes dudas o si ya terminaste' : 'Guía y ayuda: haz clic para ver las instrucciones'}>
      <Robot size={72} />
      <span className="bot-hint">{trabajando ? 'Presióname si tienes dudas o si ya terminaste' : 'Guía / Ayuda'}</span>
    </button>
  )
}

/** Ventana que pregunta si ya terminó la actividad o si tiene dudas. */
export function PreguntaDialog({ step, ctx, last, onDone, onDoubt, onBack }: { step: LessonStep; ctx: TaskCtx; last: boolean; onDone: () => void; onDoubt: () => void; onBack: () => void }) {
  const t = step.task ? taskStatus(step.task, ctx) : null
  return (
    <div className="dialog-backdrop">
      <section className="win dialog lesson-pop" role="dialog" aria-label="¿Tienes dudas o terminaste?">
        <div className="ttl cell-ttl"><span className="grow">{step.title}</span><button className="cb" aria-label="Volver a la actividad" onClick={onBack}>×</button></div>
        <div className="lesson-body">
          <div className="lesson-bot"><Robot size={80} /></div>
          <div className="lesson-text">
            <h2>¿Tienes dudas o ya terminaste?</h2>
            {t && <p className={`lesson-task ${t.ok ? 'ok' : ''}`} role="status">{t.ok ? '✔ ¡Veo la actividad cumplida!' : `🎯 Todavía no veo cumplida la meta: ${t.goal}`}</p>}
            {t && !t.ok && t.hint && <p className="lesson-hint" role="status">💡 {t.hint}</p>}
          </div>
        </div>
        <div className="lesson-nav">
          <button className="btn" onClick={onDoubt}>Tengo dudas</button>
          <span />
          <button className="btn on" onClick={onDone}>{last ? 'Ya terminé ✔' : 'Ya terminé ▶'}</button>
        </div>
      </section>
    </div>
  )
}
