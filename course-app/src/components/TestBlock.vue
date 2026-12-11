<script setup>
import { computed, ref, watch } from 'vue'
import RichText from './RichText.vue'

// Тест з вибором відповіді: items = [{ q, options: [...], answer: index, explain }]
const props = defineProps({
  items: { type: Array, required: true },
  storageKey: { type: String, default: 'test' },
})

const storageName = `pt-atlas:test:${props.storageKey}`
const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageName) || '[]')
    return props.items.map((_, i) => (Number.isInteger(saved[i]) ? saved[i] : null))
  } catch {
    return props.items.map(() => null)
  }
}
const picked = ref(load())

watch(
  picked,
  (value) => {
    try {
      localStorage.setItem(storageName, JSON.stringify(value))
    } catch {
      /* storage may be unavailable */
    }
  },
  { deep: true },
)

const answered = computed(() => picked.value.filter((v) => v !== null).length)
const score = computed(() => picked.value.filter((v, i) => v === props.items[i].answer).length)

function pick(qi, oi) {
  if (picked.value[qi] !== null) return
  picked.value[qi] = oi
}

function reset() {
  picked.value = props.items.map(() => null)
}

function optionClass(qi, oi) {
  const p = picked.value[qi]
  if (p === null) return ''
  if (oi === props.items[qi].answer) return 'is-correct'
  if (oi === p) return 'is-wrong'
  return 'is-dim'
}
</script>

<template>
  <div class="test">
    <div v-for="(item, qi) in items" :key="qi" class="test__item">
      <p class="test__q">
        <span class="quiz__num">{{ String(qi + 1).padStart(2, '0') }}</span>
        <RichText :text="item.q" />
      </p>
      <div class="test__options" role="group" :aria-label="`Питання ${qi + 1}`">
        <button
          v-for="(opt, oi) in item.options"
          :key="oi"
          type="button"
          class="test__opt"
          :class="optionClass(qi, oi)"
          :disabled="picked[qi] !== null"
          @click="pick(qi, oi)"
        >
          <span class="test__letter">{{ 'ABCDE'[oi] }}</span>
          <RichText :text="opt" />
        </button>
      </div>
      <p v-if="picked[qi] !== null" class="test__explain" :class="picked[qi] === item.answer ? 'is-correct' : 'is-wrong'">
        <strong>{{ picked[qi] === item.answer ? 'Правильно.' : 'Ні.' }}</strong>{{ ' ' }}
        <RichText :text="item.explain || ''" />
      </p>
    </div>
    <div class="test__footer">
      <span>Результат: <strong>{{ score }}</strong> / {{ items.length }}<template v-if="answered < items.length"> · відповіли на {{ answered }}</template></span>
      <button v-if="answered" type="button" class="quiz__toggle" @click="reset">Пройти ще раз</button>
    </div>
  </div>
</template>
