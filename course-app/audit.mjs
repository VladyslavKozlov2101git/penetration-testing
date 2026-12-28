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
    dia: count(b, 'diagram'),
    test: b.filter((x) => x.type === 'test').reduce((s, x) => s + x.items.length, 0),
    lvl: b.filter((x) => x.type === 'levels').reduce((s, x) => s + (x.tiers?.length || 0), 0),
    cases: b.filter((x) => x.type === 'callout' && x.tone === 'case').length,
    words: w,
  })
}
rows.sort((a, b) => a.words - b.words)
console.log('N   slug                          KB    h2  h3   p  ul code quiz chk tab dia test lvl case words')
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
    String(r.dia).padStart(3),
    String(r.test).padStart(4),
    String(r.lvl).padStart(3),
    String(r.cases).padStart(4),
    String(r.words).padStart(5),
  )
}
const avg = Math.round(totW / lessons.length)
console.log(`\nAVG words/lesson: ${avg} | total: ${totW} | lessons: ${lessons.length}`)
const thin = rows.filter((r) => r.words < avg * 0.85).map((r) => r.n)
console.log('BELOW 85% of avg:', thin.join(', '))

const pos = [0, 0, 0, 0, 0]
for (const l of lessons) for (const b of [...l.theory, ...l.practice]) if (b.type === 'test') for (const t of b.items) pos[t.answer]++
console.log('correct-answer position A..E:', pos.join(' / '))
console.log('lessons without diagram/test/case:', rows.filter((r) => !r.dia || !r.test || !r.cases).map((r) => r.n).join(', ') || 'none')

// Тест «вгадай найдовшу»: правильний варіант не має виділятися довжиною
const giveaway = []
let items = 0
let longest = 0
for (const l of lessons) for (const b of [...l.theory, ...l.practice]) if (b.type === 'test') b.items.forEach((t, i) => {
  items++
  const lens = t.options.map((o) => o.length)
  const others = lens.filter((_, j) => j !== t.answer)
  if (lens[t.answer] >= Math.max(...others)) longest++
  if (lens[t.answer] > Math.max(...others) * 1.25) giveaway.push(`${l.number}#${i + 1}`)
})
console.log(`correct is longest: ${longest}/${items} (${Math.round((100 * longest) / items)}%)`)
console.log('giveaway (>1.25x longest distractor):', giveaway.join(' ') || 'none')
