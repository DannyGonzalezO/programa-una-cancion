import { useState } from 'react'
import { BORRADORES, LESSONS } from '../course/lessons'
import { countChanges, exportEdits, identity, isChanged, loadEdits, prune, saveEdits, sig, type Entry, type GuionEdits } from '../course/guion-edits'
import { Robot } from './Robot'
import { Rich } from './rich'
import { ACOMPANANTES, NOMBRES_GIF, ROBOT_GIFS } from '../course/robot'

/** Editor del guion del robot: navega por las clases, edita, agrega, borra y reordena pasos, y exporta los cambios con sugerencias. */
export function GuionEditor({ onBack, borrador }: { onBack: () => void; borrador: boolean }) {
  const clases = Object.keys(LESSONS).map(Number).filter((c) => borrador || !BORRADORES.includes(c))
  const [tab, setTab] = useState<'pasos' | 'sugerencias'>('pasos')
  const [n, setN] = useState(clases[0])
  const [i, setI] = useState(0)
  const [inicio] = useState(() => { const r = prune(LESSONS, loadEdits()); if (r.dropped.length) saveEdits(r.edits); return r })
  const [edits, setEdits] = useState<GuionEdits>(inicio.edits)
  const [msg, setMsg] = useState(inicio.dropped.length ? `Se descartaron cambios viejos de la clase ${inicio.dropped.join(', ')}: el guion cambió desde que los hiciste (ya están incorporados).` : '')
  const lesson = LESSONS[n]
  const list: Entry[] = edits.clases[String(n)] ?? identity(lesson)
  const entry = list[Math.min(i, list.length - 1)] ?? {}
  const idx = Math.min(i, Math.max(list.length - 1, 0))
  const orig = entry.o !== undefined ? lesson.steps[entry.o] : undefined
  const goalOrig = typeof orig?.task?.goal === 'string' ? orig.task.goal : undefined
  const codeOrig = typeof orig?.code === 'string' ? orig.code : undefined
  const total = countChanges(LESSONS, edits)

  const commit = (next: GuionEdits) => { setEdits(next); saveEdits(next) }
  const setList = (nl: Entry[], cn = n) => {
    const clasesN = { ...edits.clases }
    const sigs = { ...(edits.sigs ?? {}) }
    if (isChanged(LESSONS[cn], nl)) { clasesN[String(cn)] = nl; sigs[String(cn)] = sig(LESSONS[cn]) } else { delete clasesN[String(cn)]; delete sigs[String(cn)] }
    commit({ ...edits, clases: clasesN, sigs })
  }
  const patch = (p: Partial<Entry>) => {
    const e: Entry = { ...entry, ...p }
    if (e.imagen === (orig?.imagen ?? '')) delete e.imagen
    if (e.robotGif === (orig?.robotGif ?? '')) delete e.robotGif
    if (orig) {
      if (e.title === orig.title) delete e.title
      if (e.text === orig.text) delete e.text
      if (e.goal === goalOrig) delete e.goal
      if (e.code === codeOrig) delete e.code
    }
    setList(list.map((x, k) => (k === idx ? e : x)))
  }
  const title = entry.title ?? orig?.title ?? ''
  const text = entry.text ?? orig?.text ?? ''
  const goal = entry.goal ?? goalOrig
  const code = entry.code ?? codeOrig
  const robotGif = entry.robotGif ?? orig?.robotGif ?? ''
  const imagen = entry.imagen ?? orig?.imagen ?? ''
  const eliminados = lesson.steps.map((s, o) => ({ s, o })).filter(({ o }) => !list.some((e) => e.o === o))

  const nuevo = () => { const nl = [...list]; nl.splice(idx + 1, 0, { title: 'Paso nuevo', text: 'Escribe aquí lo que dice el robot.' }); setList(nl); setI(idx + 1) }
  const borrar = () => { if (list.length <= 1 || !window.confirm('¿Borrar este paso? Podrás restaurarlo desde «Pasos eliminados».')) return; setList(list.filter((_, k) => k !== idx)); setI(Math.max(0, idx - 1)) }
  const mover = (d: number) => { const j = idx + d; if (j < 0 || j >= list.length) return; const nl = [...list];[nl[idx], nl[j]] = [nl[j], nl[idx]]; setList(nl); setI(j) }
  const restaurar = (o: number) => { setList([...list, { o }]); setI(list.length) }
  const restaurarPaso = () => { if (entry.o !== undefined) setList(list.map((x, k) => (k === idx ? { o: x.o } : x))) }
  const conCambios = (e: Entry) => e.title !== undefined || e.text !== undefined || e.goal !== undefined || e.code !== undefined

  const file = () => exportEdits(LESSONS, edits)
  const download = () => {
    const url = URL.createObjectURL(new Blob([file()], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'cambios-del-guion.json'; a.click(); URL.revokeObjectURL(url)
    setMsg('Archivo descargado.')
  }
  const copy = async () => { try { await navigator.clipboard.writeText(file()); setMsg('Copiado: pégalo en el chat.') } catch { setMsg('No pude copiar; usa «Descargar».') } }
  const importar = async (f: File | undefined) => {
    if (!f) return
    try { const j = JSON.parse(await f.text()) as { crudo?: GuionEdits }; if (j.crudo) { const r = prune(LESSONS, { clases: j.crudo.clases ?? {}, sugerencias: j.crudo.sugerencias ?? '', sigs: j.crudo.sigs }); commit(r.edits); setMsg(r.dropped.length ? `Importado; se ignoraron los cambios de la clase ${r.dropped.join(', ')} porque el guion cambió desde entonces.` : 'Cambios importados.') } else setMsg('El archivo no tiene cambios.') } catch { setMsg('No pude leer ese archivo.') }
  }
  const borrarTodo = () => { if (window.confirm('¿Borrar todos los cambios y sugerencias guardados en este navegador?')) { commit({ clases: {}, sugerencias: '', sigs: {} }); setMsg('Cambios borrados.') } }

  return (
    <div className="win menu guion-ed">
      <div className="ttl">Editor del guion</div>
      <div className="guion-bar">
        <button className="btn" onClick={onBack}>← Menú</button>
        <button className={`btn${tab === 'pasos' ? ' on' : ''}`} onClick={() => setTab('pasos')}>Pasos del robot</button>
        <button className={`btn${tab === 'sugerencias' ? ' on' : ''}`} onClick={() => setTab('sugerencias')}>Sugerencias generales{edits.sugerencias.trim() ? ' ✎' : ''}</button>
        <span className="grow" />
        <span className="muted" role="status">{msg || `${total} ${total === 1 ? 'cambio' : 'cambios'}`}</span>
        <button className="btn on" onClick={download} disabled={!total}>Descargar cambios</button>
        <button className="btn" onClick={() => void copy()} disabled={!total}>Copiar cambios</button>
        <label className="btn">Importar<input type="file" accept="application/json" hidden onChange={(e) => void importar(e.target.files?.[0])} /></label>
        <button className="btn" onClick={borrarTodo} disabled={!total}>Borrar todo</button>
      </div>
      {tab === 'sugerencias' ? (
        <div className="guion-body"><main className="guion-main">
          <h2>Sugerencias generales</h2>
          <p className="muted">Ideas que no son de un paso en particular: cambios de plataforma, de dinámica, nuevas actividades, errores que viste… Se suman al archivo de cambios y yo las reviso después.</p>
          <textarea className="sk" rows={16} aria-label="Sugerencias generales" value={edits.sugerencias} onChange={(e) => commit({ ...edits, sugerencias: e.target.value })} placeholder="Escribe aquí tus sugerencias…" />
        </main></div>
      ) : (
      <div className="guion-body">
        <aside className="guion-nav" aria-label="Clases y pasos">
          {clases.map((c) => {
            const l = edits.clases[String(c)] ?? identity(LESSONS[c])
            return (
              <div key={c}>
                <b className="guion-clase">{LESSONS[c].name}</b>
                {l.map((e, k) => {
                  const s = e.o !== undefined ? LESSONS[c].steps[e.o] : undefined
                  return (
                    <button key={k} className={`guion-step${c === n && k === idx ? ' on' : ''}`} onClick={() => { setN(c); setI(k) }}>
                      {k + 1}. {e.title ?? s?.title ?? 'Paso nuevo'}{s?.task ? ' 🎯' : ''}{e.o === undefined ? ' ✚' : conCambios(e) || e.o !== k ? ' ✎' : ''}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </aside>
        <main className="guion-main">
          <h2>{lesson.name} · paso {idx + 1} de {list.length}{entry.o === undefined ? ' (nuevo)' : ''}</h2>
          <label>Título<input className="sk" type="text" value={title} onChange={(e) => patch({ title: e.target.value })} /></label>
          <label>Texto del robot (Enter = nueva línea)<textarea className="sk" rows={9} value={text} onChange={(e) => patch({ text: e.target.value })} /></label>
          {goal !== undefined
            ? <label>Meta de la actividad<input className="sk" type="text" value={goal} onChange={(e) => patch({ goal: e.target.value })} /></label>
            : orig?.task && <p className="muted">La meta de esta actividad cambia según lo que escribe el estudiante; si quieres cambiarla, anótalo en las sugerencias.</p>}
          {entry.o === undefined || codeOrig !== undefined || orig?.code === undefined
            ? <label>Código que se pone en la celda (déjalo vacío si el paso no cambia el código)<textarea className="sk code" rows={6} value={code ?? ''} onChange={(e) => patch({ code: e.target.value === '' && codeOrig === undefined ? undefined : e.target.value })} /></label>
            : <p className="muted">El código de este paso parte de lo que escribió el estudiante antes; si quieres cambiarlo, anótalo en las sugerencias.</p>}
          <div className="guion-gifs">
            <label>Robot en este paso
              <select className="sk" aria-label="GIF del robot" value={robotGif} onChange={(ev) => patch({ robotGif: ev.target.value })}>
                <option value="">Automático (va cambiando solo)</option>
                {ROBOT_GIFS.map((g) => <option key={g.archivo} value={g.archivo}>{NOMBRES_GIF[g.archivo] ?? g.archivo}</option>)}
              </select>
            </label>
            <label>Imagen que lo acompaña
              <select className="sk" aria-label="Imagen acompañante" value={imagen} onChange={(ev) => patch({ imagen: ev.target.value })}>
                <option value="">Ninguna</option>
                {ACOMPANANTES.map((a) => <option key={a.archivo} value={a.archivo}>{a.nombre}</option>)}
              </select>
            </label>
          </div>
          <div className="guion-actions">
            <button className="btn" disabled={idx === 0} onClick={() => setI(idx - 1)}>◀ Anterior</button>
            <button className="btn" disabled={idx === list.length - 1} onClick={() => setI(idx + 1)}>Siguiente ▶</button>
            <button className="btn" disabled={idx === 0} onClick={() => mover(-1)}>↑ Subir paso</button>
            <button className="btn" disabled={idx === list.length - 1} onClick={() => mover(1)}>↓ Bajar paso</button>
            <button className="btn" onClick={nuevo}>＋ Agregar paso después</button>
            <button className="btn" onClick={borrar} disabled={list.length <= 1}>Borrar paso</button>
            <button className="btn" disabled={entry.o === undefined || !conCambios(entry)} onClick={restaurarPaso}>Restaurar textos</button>
          </div>
          <p className="muted">Ojo: cada paso original desbloquea cosas de la plataforma (instrumento, piano roll, etc.). Si borras o mueves pasos, yo reviso que todo siga funcionando al incorporarlos.</p>
          <h3>Así se ve</h3>
          <div className="guion-preview">
            <Robot size={90} gif={robotGif || undefined} />{imagen && <img className="lesson-img" height={90} src={`${import.meta.env.BASE_URL}robot/${imagen}`} alt="" />}
            <div><b>{title}</b>{text.split('\n').map((l, k) => <p key={k}><Rich text={l} /></p>)}{goal !== undefined && <p className="lesson-task">🎯 {goal}</p>}</div>
          </div>
          {eliminados.length > 0 && <details><summary>Pasos eliminados ({eliminados.length})</summary>
            {eliminados.map(({ s, o }) => <div key={o}>{o + 1}. {s.title} <button className="btn small" onClick={() => restaurar(o)}>Restaurar al final</button></div>)}
          </details>}
        </main>
      </div>)}
    </div>
  )
}
