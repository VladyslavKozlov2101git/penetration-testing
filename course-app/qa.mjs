import { lessons } from './src/data/lessons/index.js'

const issues = []
const text = (v, path) => {
  if (typeof v === 'string') {
    if (/\s{2,}[^\n]/.test(v) && !v.includes('`')) issues.push(`${path}: double space`)
    if (/[А-Яа-яІіЇїЄєҐґ]{2,}[A-Za-z][А-Яа-яІіЇїЄєҐґ]{2,}/.test(v)) issues.push(`${path}: latin-in-cyrillic -> ${v.slice(0, 60)}`)
    if (/[a-zA-Zа-яА-Я]\[[а-яі]+\]/.test(v)) issues.push(`${path}: bracket glitch`)
    if (v.includes('undefined') || v.includes('NaN')) issues.push(`${path}: undefined/NaN`)
    if (!v.includes(String.fromCharCode(96)) && /"/.test(v)) issues.push(`${path}: straight quote in prose`)
  } else if (Array.isArray(v)) v.forEach((x, i) => text(x, `${path}[${i}]`))
  else if (v && typeof v === 'object') {
    for (const [k, val] of Object.entries(v)) {
      if (k === 'code') continue
      text(val, `${path}.${k}`)
    }
  }
}

for (const l of lessons) {
  text(l.theory, `${l.number}.theory`)
  text(l.practice, `${l.number}.practice`)
  const has = (id) => l.theory.some((b) => b.id === id) || l.practice.some((b) => b.id === id)
  for (const id of ['goal', 'quiz', 'checklist', 'success', 'levels']) {
    if (!has(id)) issues.push(`${l.number} ${l.slug}: missing section ${id}`)
  }
  const tabs = [...l.theory, ...l.practice].filter((b) => b.type === 'table')
  for (const t of tabs) {
    for (const row of t.rows) {
      if (row.length !== t.head.length) issues.push(`${l.number}: table row length ${row.length} != ${t.head.length}`)
    }
  }
}
console.log(issues.length ? issues.join('\n') : 'QA CLEAN')
console.log('issues:', issues.length)
