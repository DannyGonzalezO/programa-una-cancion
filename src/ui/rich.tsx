import type { ReactNode } from 'react'

/** Marcas de resaltado en los textos del robot: **definición**, [[instrucción]] y `código`. */
export type Marca = { s: number; e: number; k: 'def' | 'inst' | 'code' }
const RE = /\*\*(.+?)\*\*|\[\[(.+?)\]\]|`([^`\n]+?)`/g

export function parseRich(raw: string): { plain: string; marks: Marca[] } {
  let plain = ''
  let last = 0
  const marks: Marca[] = []
  for (const m of raw.matchAll(RE)) {
    plain += raw.slice(last, m.index)
    const [k, t] = m[1] !== undefined ? (['def', m[1]] as const) : m[2] !== undefined ? (['inst', m[2]] as const) : (['code', m[3]] as const)
    // dentro de una definición o instrucción puede haber `código`
    for (const [j, parte] of (k === 'code' ? [t] : t.split('`')).entries()) {
      if (!parte) continue
      marks.push({ s: plain.length, e: plain.length + parte.length, k: j % 2 ? 'code' : k })
      plain += parte
    }
    last = m.index! + m[0].length
  }
  plain += raw.slice(last)
  return { plain, marks }
}

/** Dibuja plain[from,to) con sus marcas (una marca partida entre dos tramos mantiene su estilo). */
export function renderRich(plain: string, marks: Marca[], from: number, to: number): ReactNode[] {
  const out: ReactNode[] = []
  let pos = from
  const push = (a: number, b: number, k?: Marca['k']) => {
    if (b <= a) return
    const t = plain.slice(a, b)
    out.push(k ? (k === 'code' ? <code key={a} className="hl-code">{t}</code> : <span key={a} className={`hl-${k}`}>{t}</span>) : t)
  }
  for (const m of marks) {
    if (m.e <= from || m.s >= to) continue
    push(pos, Math.max(m.s, from))
    push(Math.max(m.s, from), Math.min(m.e, to), m.k)
    pos = Math.min(m.e, to)
  }
  push(pos, to)
  return out
}

/** Texto completo con marcas, para vistas previas. */
export function Rich({ text }: { text: string }) {
  const { plain, marks } = parseRich(text)
  return <>{renderRich(plain, marks, 0, plain.length)}</>
}
