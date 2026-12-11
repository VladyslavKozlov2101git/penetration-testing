<script setup>
import { computed } from 'vue'
import RichText from './RichText.vue'

// Схема з даних, без бібліотек: flow — ланцюжок блоків, sequence — діаграма послідовності.
const props = defineProps({
  block: { type: Object, required: true },
})

const TONES = { k: 'c-k', a: 'c-a', m: 'c-m', d: 'c-d', g: 'c-g' }
const tone = (t, fallback = 'a') => TONES[t] || TONES[fallback]

// ponytail: перенос за кількістю символів, не за реальною шириною шрифту
function wrap(text, max) {
  const lines = []
  let line = ''
  for (const word of String(text).split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line)
      line = word
    } else line = line ? line + ' ' + word : word
  }
  if (line) lines.push(line)
  return lines
}

const flow = computed(() => {
  const nodes = props.block.nodes || []
  const perRow = props.block.perRow || Math.min(nodes.length, 4)
  const W = 180
  const GAP = 44
  const lineH = 17
  const items = nodes.map((n, i) => ({
    ...n,
    cls: tone(n.tone, i === nodes.length - 1 ? 'm' : 'a'),
    lines: wrap(n.label, 20),
    subLines: n.sub ? wrap(n.sub, 26) : [],
  }))
  const H = Math.max(...items.map((n) => 24 + n.lines.length * lineH + n.subLines.length * 15), 64)
  const ROWGAP = 46
  items.forEach((n, i) => {
    n.x = 10 + (i % perRow) * (W + GAP)
    n.y = 10 + Math.floor(i / perRow) * (H + ROWGAP)
  })
  const edges = []
  for (let i = 1; i < items.length; i++) {
    const a = items[i - 1]
    const b = items[i]
    const label = nodes[i].edge || ''
    if (a.y === b.y) {
      edges.push({ d: `M${a.x + W} ${a.y + H / 2} H${b.x - 8}`, hx: b.x, hy: b.y + H / 2, dir: 'r', label, lx: a.x + W + GAP / 2, ly: a.y + H / 2 - 8 })
    } else {
      const midY = a.y + H + ROWGAP / 2
      edges.push({ d: `M${a.x + W / 2} ${a.y + H} V${midY} H${b.x + W / 2} V${b.y - 8}`, hx: b.x + W / 2, hy: b.y, dir: 'd', label, lx: (a.x + b.x + W) / 2, ly: midY - 6 })
    }
  }
  const rows = Math.ceil(items.length / perRow)
  return { items, edges, W, H, width: 20 + perRow * W + (perRow - 1) * GAP, height: 20 + rows * H + (rows - 1) * ROWGAP }
})

const seq = computed(() => {
  const actors = props.block.actors || []
  const steps = props.block.steps || []
  const COL = 170
  const width = actors.length * COL
  const cx = (i) => COL / 2 + i * COL
  const HEAD = 56
  let y = HEAD + 30
  const rows = steps.map((s, i) => {
    const lines = wrap(s.label, s.from === s.to ? 22 : Math.max(18, Math.abs(s.to - s.from) * 24 - 2))
    // самопетля на останньому учасникові дзеркалиться вліво, щоб підпис не вилазив за край
    const row = { ...s, dir: s.from === actors.length - 1 ? -1 : 1, n: i + 1, lines, cls: tone(s.tone, 'k'), y: y + lines.length * 15 }
    y = row.y + 28
    return row
  })
  return { actors: actors.map((a, i) => ({ label: a, x: cx(i), lines: wrap(a, 17) })), rows, width, height: y, HEAD, cx }
})
</script>

<template>
  <figure class="figure">
    <div class="figure__art" role="img" :aria-label="block.caption">
      <svg v-if="block.kind === 'sequence'" :viewBox="`0 0 ${seq.width} ${seq.height}`" :style="{ minWidth: seq.width * 0.7 + 'px' }">
        <defs>
          <marker id="seq-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
          </marker>
        </defs>
        <g v-for="(a, i) in seq.actors" :key="'a' + i" :class="i === 0 ? 'c-d' : 'c-a'">
          <rect class="sh" :x="a.x - 78" y="4" width="156" :height="seq.HEAD - 8" rx="9" />
          <text v-for="(l, j) in a.lines" :key="j" class="b" :x="a.x" :y="seq.HEAD / 2 + 5 + (j - (a.lines.length - 1) / 2) * 16" text-anchor="middle">{{ l }}</text>
          <path class="ln" :d="`M${a.x} ${seq.HEAD} V${seq.height - 6}`" stroke-dasharray="4 5" style="stroke: var(--line-strong)" />
        </g>
        <g v-for="r in seq.rows" :key="'s' + r.n" :class="r.cls">
          <template v-if="r.from === r.to">
            <path class="ln" :d="`M${seq.cx(r.from)} ${r.y} h${36 * r.dir} v14 h${-30 * r.dir}`" marker-end="url(#seq-head)" />
            <text v-for="(l, j) in r.lines" :key="j" class="sm halo" :x="seq.cx(r.from) + 44 * r.dir" :y="r.y - (r.lines.length - 1 - j) * 15 + 10" :text-anchor="r.dir < 0 ? 'end' : 'start'">{{ j === 0 ? r.n + '. ' : '' }}{{ l }}</text>
          </template>
          <template v-else>
            <path class="ln" :d="`M${seq.cx(r.from)} ${r.y} H${seq.cx(r.to)}`" :stroke-dasharray="r.dashed ? '6 4' : null" marker-end="url(#seq-head)" />
            <text v-for="(l, j) in r.lines" :key="j" class="sm halo" :x="(seq.cx(r.from) + seq.cx(r.to)) / 2" :y="r.y - 7 - (r.lines.length - 1 - j) * 15" text-anchor="middle">{{ j === 0 ? r.n + '. ' : '' }}{{ l }}</text>
          </template>
        </g>
      </svg>

      <svg v-else :viewBox="`0 0 ${flow.width} ${flow.height}`" :style="{ minWidth: flow.width * 0.7 + 'px' }">
        <g v-for="(e, i) in flow.edges" :key="'e' + i" class="c-k">
          <path class="ln" :d="e.d" />
          <path class="hd" :d="e.dir === 'r' ? `M${e.hx} ${e.hy} l-9 -5 v10 z` : `M${e.hx} ${e.hy} l-5 -9 h10 z`" />
          <text v-if="e.label" class="sm halo" :x="e.lx" :y="e.ly" text-anchor="middle">{{ e.label }}</text>
        </g>
        <g v-for="(n, i) in flow.items" :key="'n' + i" :class="n.cls">
          <rect class="sh" :x="n.x" :y="n.y" :width="flow.W" :height="flow.H" rx="10" />
          <text
            v-for="(l, j) in n.lines"
            :key="'l' + j"
            class="b"
            :x="n.x + flow.W / 2"
            :y="n.y + flow.H / 2 - ((n.lines.length + n.subLines.length) * 16) / 2 + 13 + j * 17"
            text-anchor="middle"
          >{{ l }}</text>
          <text
            v-for="(l, j) in n.subLines"
            :key="'s' + j"
            class="sm"
            :x="n.x + flow.W / 2"
            :y="n.y + flow.H / 2 - ((n.lines.length + n.subLines.length) * 16) / 2 + 13 + n.lines.length * 17 + j * 15"
            text-anchor="middle"
          >{{ l }}</text>
        </g>
      </svg>
    </div>
    <figcaption class="figure__caption"><RichText :text="block.caption" /></figcaption>
  </figure>
</template>
