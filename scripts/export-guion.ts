// Exporta el guion de todas las clases (textos del robot, actividades y código de ejemplo) a un archivo de texto.
// Uso: npx tsx scripts/export-guion.ts > guion.md
import { LESSONS } from '../src/course/lessons'

const out: string[] = []
out.push('# GUION DEL CURSO «PROGRAMA UNA CANCIÓN»')
out.push('')
out.push('Cada paso muestra lo que dice Bot Lennon (TEXTO), la actividad que debe cumplir el estudiante (ACTIVIDAD) y el código que aparece en la celda (CÓDIGO).')
out.push('Edita solo los textos y las metas; lo que está entre [corchetes] describe lo que hace la plataforma en ese paso.')
out.push('Cuando termines, envíame el archivo y lo paso a la plataforma.')
out.push('')
for (const n of Object.keys(LESSONS).map(Number).sort((a, b) => a - b)) {
  const l = LESSONS[n]
  out.push('='.repeat(70), l.name.toUpperCase(), '='.repeat(70), '')
  out.push(`Título de la ventana: ${l.activity}`)
  if (l.ayudas === false) out.push('[Las ayudas escala_mayor(), acorde_mayor()… están APAGADAS: el estudiante escribe las suyas]')
  const proj = l.project()
  out.push(`[Celdas al empezar: ${proj.cells.map((c) => `«${c.title}» (${c.group})`).join(', ')} · tempo ${proj.bpm}]`)
  out.push('')
  l.steps.forEach((s, i) => {
    out.push(`--- PASO ${i + 1} de ${l.steps.length}: ${s.title}`)
    const nota: string[] = []
    if (s.unlock) nota.push('se desbloquea: ' + Object.entries(s.unlock).filter(([, v]) => v && (!Array.isArray(v) || v.length)).map(([k, v]) => (Array.isArray(v) ? `${k}=${v.join('/')}` : k)).join(', '))
    if (s.tab) nota.push(`muestra la pestaña ${s.tab}`)
    if (s.focus) nota.push(`destaca: ${s.focus}`)
    if (s.cells) nota.push(`${s.replace ? 'reemplaza las celdas por' : 'agrega las celdas'}: ${s.cells.map((c) => `«${c.title}»`).join(', ')}`)
    if (s.extras) nota.push(`presta las funciones: ${s.extras.join(', ')}`)
    if (nota.length) out.push(`[${nota.join(' · ')}]`)
    out.push('TEXTO:', s.text.split('\n').map((x) => '  ' + x).join('\n'))
    if (s.task) out.push('ACTIVIDAD: ' + (typeof s.task.goal === 'function' ? '(lista de verificación que se actualiza sola)' : s.task.goal))
    if (s.task?.tests) out.push('  [Se prueba con: ' + s.task.tests.map((t) => `${t.expr} → ${JSON.stringify(t.expect)}`).join(' ; ') + ']')
    if (s.code !== undefined) out.push(typeof s.code === 'function' ? 'CÓDIGO EN LA CELDA: (parte del beat que dejó el estudiante en la Actividad 1, dentro de un for)' : 'CÓDIGO EN LA CELDA:', (typeof s.code === 'function' ? s.code(() => undefined) : s.code).split('\n').map((x) => '    ' + x).join('\n').trimEnd())
    if (s.cells) for (const c of s.cells) out.push(`CÓDIGO DE «${c.title}»:`, c.code.split('\n').map((x) => '    ' + x).join('\n').trimEnd())
    out.push('')
  })
}
console.log(out.join('\n'))
