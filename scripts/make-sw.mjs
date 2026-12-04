// Genera dist/precache-manifest.json y dist/sw.js después de `vite build`.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const DIST = 'dist'
const SKIP = new Set(['sw.js', 'precache-manifest.json'])

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}

const files = walk(DIST).map((p) => relative(DIST, p).split('\\').join('/')).filter((f) => !SKIP.has(f)).sort()
const hash = createHash('sha1')
for (const f of files) { hash.update(f); hash.update(readFileSync(join(DIST, f))) }
hash.update(readFileSync('scripts/sw.template.js'))
const version = hash.digest('hex').slice(0, 10)

writeFileSync(join(DIST, 'precache-manifest.json'), JSON.stringify({ version, files }))
writeFileSync(join(DIST, 'sw.js'), readFileSync('scripts/sw.template.js', 'utf8').replace('__VERSION__', version))
const mb = files.reduce((s, f) => s + statSync(join(DIST, f)).size, 0) / 1e6
console.log(`Service worker listo: ${files.length} archivos, ${mb.toFixed(1)} MB, versión ${version}`)
