<script setup>
import { ref } from 'vue'
import RichText from './RichText.vue'

// Ладдер глибини: tiers = [{ level, tag, summary, points: [...] }] — beginner → medium → pro.
const props = defineProps({
  tiers: { type: Array, required: true },
})

const active = ref(0)
const tones = ['is-l1', 'is-l2', 'is-l3']
</script>

<template>
  <div class="levels">
    <div class="levels__tabs" role="tablist" aria-label="Рівні глибини">
      <button
        v-for="(tier, i) in tiers"
        :key="i"
        type="button"
        role="tab"
        :aria-selected="active === i"
        class="levels__tab"
        :class="[tones[i], { 'is-active': active === i }]"
        @click="active = i"
      >
        <span class="levels__step">{{ i + 1 }}</span>
        <span class="levels__name">{{ tier.level }}</span>
        <span class="levels__tag">{{ tier.tag }}</span>
      </button>
    </div>

    <div class="levels__panel" :class="tones[active]">
      <p class="levels__summary"><RichText :text="tiers[active].summary" /></p>
      <ul class="levels__points">
        <li v-for="(point, i) in tiers[active].points" :key="i"><RichText :text="point" /></li>
      </ul>
    </div>
  </div>
</template>
