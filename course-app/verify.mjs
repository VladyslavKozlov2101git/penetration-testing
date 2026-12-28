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
  for (const b of [...l.theory, ...l.practice]) {
    if (b.type === 'test') for (const [i, t] of b.items.entries()) {
      if (!t.q || !Array.isArray(t.options) || t.options.length < 2 || !(t.answer >= 0 && t.answer < t.options.length) || !t.explain) errs.push(`${l.slug}: bad test item ${i}`)
    }
    if (b.type === 'levels') {
      if (!Array.isArray(b.tiers) || b.tiers.length !== 3) errs.push(`${l.slug}: levels needs 3 tiers`)
      else for (const [i, t] of b.tiers.entries()) {
        if (!t.level || !t.tag || !t.summary || !Array.isArray(t.points) || t.points.length < 2) errs.push(`${l.slug}: bad tier ${i}`)
      }
    }
    if (b.type === 'diagram') {
      if (!b.caption) errs.push(`${l.slug}: diagram without caption`)
      if (b.kind === 'sequence') {
        const n = (b.actors || []).length
        if (n < 2) errs.push(`${l.slug}: sequence needs actors`)
        for (const s of b.steps || []) if (!(s.from >= 0 && s.from < n && s.to >= 0 && s.to < n && s.label)) errs.push(`${l.slug}: bad sequence step ${JSON.stringify(s)}`)
      } else if (b.kind === 'flow') {
        if ((b.nodes || []).length < 2 || b.nodes.some((x) => !x.label)) errs.push(`${l.slug}: bad flow nodes`)
      } else errs.push(`${l.slug}: unknown diagram kind ${b.kind}`)
    }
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
