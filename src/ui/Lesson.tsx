import { useEffect, useState } from 'react'
import { FEATURE_LABEL, type Features } from '../course/features'
import type { Focus, Lesson } from '../course/lessons'
import { Robot } from './Robot'

const SELECTOR: Record<Focus, string> = {
  codigo: '.editor',
  'piano-roll': '.roll',
  instrumento: '.piano-wrap',
  reproducir: '.toolbar',
  nombre: '.ttl',
}

/** Oscurece todo menos la parte destacada, que sigue usable. */
function Spotlight({ focus }: { focus: Focus }) {
  const [r, setR] = useState<DOMRect | null>(null)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = document.querySelector(SELECTOR[focus])
      el?.scrollIntoView?.({ block: 'nearest' })
      const b = el?.getBoundingClientRect() ?? null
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
  lesson: Lesson
  step: number
  onStep: (n: number) => void
  onClose: () => void
}

/** Ventana con las explicaciones del robot; se avanza y retrocede con las flechas. */
export function LessonPopup({ lesson, step, onStep, onClose }: PopupProps) {
  const total = lesson.steps.length
  const s = lesson.steps[step]
  const last = step === total - 1
  const go = (d: number) => {
    const n = step + d
    if (n < 0) return
    if (n >= total) { onClose(); return }
    onStep(n)
  }
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.code === 'ArrowRight') go(1)
      else if (e.code === 'ArrowLeft') go(-1)
      else if (e.code === 'Escape') onClose()
    }
    window.addEventListener('keydown', kd)
    return () => window.removeEventListener('keydown', kd)
  })
  const unlocked = s.unlock ? (Object.keys(s.unlock) as (keyof Features)[]).filter((k) => k !== 'tabs' && s.unlock![k]).map((k) => FEATURE_LABEL[k as keyof typeof FEATURE_LABEL]) : []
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
          <div className="lesson-bot"><Robot size={focus ? 70 : 110} /></div>
          <div className="lesson-text">
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            {unlocked.length > 0 && <p className="lesson-unlock" role="status">🔓 Desbloqueaste: {unlocked.join(', ')}.</p>}
          </div>
        </div>
        <div className="lesson-nav">
          <button className="btn" aria-label="Paso anterior" disabled={step === 0} onClick={() => go(-1)}>◀</button>
          <span aria-live="polite">Paso {step + 1} de {total}</span>
          <button className="btn on" aria-label={last ? 'Terminar' : 'Paso siguiente'} onClick={() => go(1)}>{last ? 'Empezar ✔' : '▶'}</button>
        </div>
      </section>
    </div>
    </>
  )
}

/** El robot en una esquina; al hacerle clic vuelve a aparecer la ventana con las instrucciones. */
export function RobotCorner({ onClick }: { onClick: () => void }) {
  return (
    <button className="bot-corner" onClick={onClick} aria-label="Abrir las instrucciones del robot" title="Haz clic para ver las instrucciones">
      <Robot size={72} />
      <span className="bot-hint">¿Ayuda?</span>
    </button>
  )
}
