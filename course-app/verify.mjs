import { lessons, roadmap } from './src/data/lessons/index.js'
import { glossary, glossaryById } from './src/data/glossary.js'
import { course } from './src/data/course.js'

const errs = []
if (lessons.length !== 31) errs.push(`lessons=${lessons.length}`)
if (roadmap.length !== 31) errs.push(`roadmap=${roadmap.length}`)
const rSlugs = roadmap.map(r => r.slug).sort().join(',')
const lSlugs = lessons.map(l => l.slug).sort().join(',')
if (rSlugs !== lSlugs) errs.push('slug mismatch roadmap/lessons')
for (const l of lessons) {
  for (const k of ['number','slug','title','subtitle','eyebrow','time','source','tags','result','theory','practice']) {
    if (l[k] === undefined || l[k] === '' || (Array.isArray(l[k]) && !l[k].length)) errs.push(`${l.slug}: missing ${k}`)
  }
  const stripCode = (v) => Array.isArray(v) ? v.map(stripCode) : (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'code').map(([k, val]) => [k, stripCode(val)])) : v)
  const content = JSON.stringify(stripCode(l))
  for (const m of content.matchAll(/\{\{\s*([a-z0-9-]+)/g)) {
    if (!glossaryById[m[1]]) errs.push(`${l.slug}: unknown term ${m[1]}`)
  }
}
const codes = glossary.map(g => g.code)
if (new Set(codes).size !== codes.length) errs.push('duplicate glossary codes')
for (const g of glossary) {
  for (const r of (g.related||[])) if (!glossaryById[r]) errs.push(`${g.id}: bad related ${r}`)
  for (const n of (g.lessons||[])) if (!lessons.some(l => Number(l.number)===n)) errs.push(`${g.id}: bad lesson ${n}`)
}
console.log('lessons:', lessons.length, '| glossary:', glossary.length, '| stream:', course.startDate, '-', course.endDate)
console.log('modules:', [...new Set(roadmap.map(r=>r.module))].length)
console.log(errs.length ? 'ERRORS:\n'+errs.join('\n') : 'ALL CHECKS PASSED')
process.exit(errs.length ? 1 : 0)
