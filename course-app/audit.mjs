import { lessons } from './src/data/lessons/index.js'

const count = (blocks, type) => blocks.filter((b) => b.type === type).length
const words = (v) => {
  if (typeof v === 'string') return v.split(/\s+/).filter(Boolean).length
  if (Array.isArray(v)) return v.reduce((s, x) => s + words(x), 0)
  if (v && typeof v === 'object') return Object.values(v).reduce((s, x) => s + (typeof x === 'string' || Array.isArray(x) || typeof x === 'object' ? words(x) : 0), 0)
  return 0
}
const rows = []
let totW = 0
for (const l of lessons) {
  const b = [...l.theory, ...l.practice]
  const w = words(l.theory) + words(l.practice)
  totW += w
  rows.push({
    n: l.number,
    slug: l.slug,
    kb: +(JSON.stringify(l).length / 1024).toFixed(1),
    h2: count(b, 'h2'),
    h3: count(b, 'h3'),
    p: count(b, 'p'),
    ul: count(b, 'ul') + count(b, 'ol'),
    code: count(b, 'code'),
    quiz: b.filter((x) => x.type === 'quiz').reduce((s, x) => s + x.items.length, 0),
    chk: b.filter((x) => x.type === 'checklist').reduce((s, x) => s + x.items.length, 0),
    tab: count(b, 'table'),
    words: w,
  })
}
rows.sort((a, b) => a.words - b.words)
console.log('N   slug                          KB    h2  h3   p  ul code quiz chk tab words')
for (const r of rows) {
  console.log(
    String(r.n).padEnd(4),
    r.slug.padEnd(30),
    String(r.kb).padStart(5),
    String(r.h2).padStart(3),
    String(r.h3).padStart(3),
    String(r.p).padStart(4),
    String(r.ul).padStart(3),
    String(r.code).padStart(4),
    String(r.quiz).padStart(4),
    String(r.chk).padStart(4),
    String(r.tab).padStart(3),
    String(r.words).padStart(5),
  )
}
const avg = Math.round(totW / lessons.length)
console.log(`\nAVG words/lesson: ${avg} | total: ${totW} | lessons: ${lessons.length}`)
const thin = rows.filter((r) => r.words < avg * 0.85).map((r) => r.n)
console.log('BELOW 85% of avg:', thin.join(', '))
