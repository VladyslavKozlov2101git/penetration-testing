<script setup>
import { computed } from 'vue'
import RichText from '../components/RichText.vue'
import { lessons, roadmap } from '../data/lessons'
import { glossary } from '../data/glossary'
import { course, formatSteps, pricePerContentLesson, pricePerSession, stackGroups } from '../data/course'

const readyCount = computed(() => roadmap.filter((item) => item.available).length)
const priceFormatted = course.priceUah.toLocaleString('uk-UA')

const moduleGroups = computed(() => {
  const groups = []
  for (const item of roadmap) {
    let group = groups.find((g) => g.module === item.module)
    if (!group) {
      group = { module: item.module, items: [] }
      groups.push(group)
    }
    group.items.push(item)
  }
  return groups
})

function lessonTime(number) {
  return lessons.find((lesson) => lesson.number === number)?.time
}
</script>

<template>
  <div class="home">
    <section class="home-hero">
      <div class="home-hero__copy">
        <span class="eyebrow">Інтерактивний курс · robot_dreams</span>
        <h1 class="home-hero__title">Атлас пентесту</h1>
        <p class="home-hero__lead">
          {{
            '31 заняття від розвідки до звіту: мережі, OSINT, веб і API, мобільні застосунки, хмари,'
          }}
          Wi-Fi та LLM, Linux/Windows, Docker і фінальна презентація проєкту. Кожне поняття
          підкреслене: наведіть або клікніть, щоб відкрити визначення.
        </p>
        <p class="home-hero__demo">
          <RichText
            text="Спробуйте: наведіть на {{attack-surface|поверхню атаки}} або {{sqli|SQLi}} — це і є словничок у дії."
          />
        </p>
        <div class="home-hero__actions">
          <RouterLink to="/lesson/intro-cybersecurity" class="button button--primary">
            Почати заняття 01
          </RouterLink>
          <RouterLink to="/glossary" class="button button--ghost">Відкрити словничок</RouterLink>
        </div>
        <dl class="home-stats">
          <div class="home-stats__item">
            <dt>Занять</dt>
            <dd>{{ roadmap.length }}</dd>
          </div>
          <div class="home-stats__item">
            <dt>Модулів</dt>
            <dd>{{ course.modules }}</dd>
          </div>
          <div class="home-stats__item">
            <dt>Ціна курсу</dt>
            <dd>{{ priceFormatted }} ₴</dd>
          </div>
          <div class="home-stats__item">
            <dt>Термінів</dt>
            <dd>{{ glossary.length }}</dd>
          </div>
        </dl>
      </div>

      <div class="hero-chart" role="img" aria-label="Життєвий цикл пентесту: розвідка, сканування, експлуатація, закріплення, звіт">
        <div class="hero-chart__head">
          <span class="hero-chart__label">PENTEST LIFECYCLE</span>
          <span class="hero-chart__delta">31 заняття</span>
        </div>
        <svg viewBox="0 0 440 280" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="chainFill" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#0f766e" stop-opacity=".85" />
              <stop offset="100%" stop-color="#d97c1e" stop-opacity=".9" />
            </linearGradient>
          </defs>
          <path d="M28 140 H412" stroke="url(#chainFill)" stroke-width="3" stroke-linecap="round" />
          <g font-family="JetBrains Mono, monospace" font-size="10.5" fill="#405054" text-anchor="middle">
            <circle cx="48" cy="140" r="17" fill="#0f766e" />
            <text x="48" y="144" fill="#fff" font-size="11">01</text>
            <text x="48" y="182" fill="#111a1d" font-size="11" font-weight="600">Розвідка</text>
            <text x="48" y="198">OSINT · Shodan</text>

            <circle cx="136" cy="140" r="17" fill="#0f766e" />
            <text x="136" y="144" fill="#fff" font-size="11">02</text>
            <text x="136" y="182" fill="#111a1d" font-size="11" font-weight="600">Сканування</text>
            <text x="136" y="198">Nmap · Nuclei</text>

            <circle cx="224" cy="140" r="17" fill="#0f766e" />
            <text x="224" y="144" fill="#fff" font-size="11">03</text>
            <text x="224" y="182" fill="#111a1d" font-size="11" font-weight="600">Експлуатація</text>
            <text x="224" y="198">Burp · sqlmap</text>

            <circle cx="312" cy="140" r="17" fill="#d97c1e" />
            <text x="312" y="144" fill="#fff" font-size="11">04</text>
            <text x="312" y="182" fill="#111a1d" font-size="11" font-weight="600">Закріплення</text>
            <text x="312" y="198">privEsc · lateral</text>

            <circle cx="396" cy="140" r="17" fill="#d97c1e" />
            <text x="396" y="144" fill="#fff" font-size="11">05</text>
            <text x="396" y="182" fill="#111a1d" font-size="11" font-weight="600">Звіт</text>
            <text x="396" y="198">CISO + dev</text>
          </g>
          <g stroke="#134e4a" stroke-opacity=".18">
            <path d="M28 100 H412" stroke-dasharray="3 6" />
            <path d="M28 176 H412" stroke-dasharray="3 6" />
          </g>
          <text x="28" y="88" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="10">scope → recon → scan → exploit → persist → report</text>
          <text x="28" y="238" fill="#4b5563" font-family="JetBrains Mono, monospace" font-size="10">кожна тема: демо → лаба → звіт → перевірка лектором</text>
        </svg>
        <div class="hero-chart__foot">
          <span>scope</span>
          <span class="hero-chart__note">розвідка → сканування → експлуатація → закріплення → звіт</span>
          <span>report</span>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="section-head">
        <span class="eyebrow">Маршрут</span>
        <h2 class="section-head__title">Девʼять модулів: від розвідки до звіту</h2>
        <p class="section-head__note">
          Як у програмі robot_dreams: кожне заняття — демо від лектора, лабораторна робота, звіт
          за шаблоном і перевірка. Q&amp;A-сесії — заняття 17 і 28.
        </p>
      </div>

      <template v-for="group in moduleGroups" :key="group.module">
        <h3 class="sub-title">{{ group.module }}</h3>
        <div class="lesson-grid">
          <template v-for="item in group.items" :key="item.number">
            <RouterLink
              v-if="item.available"
              :to="`/lesson/${item.slug}`"
              class="lesson-card"
            >
              <div class="lesson-card__top">
                <span class="lesson-card__num">{{ item.number }}</span>
                <span class="lesson-card__badge">{{ item.date }}</span>
              </div>
              <h3 class="lesson-card__title">{{ item.title }}</h3>
              <p class="lesson-card__note">{{ item.note }}</p>
              <div class="lesson-card__foot">
                <span>{{ lessonTime(item.number) }}</span>
                <span class="lesson-card__arrow" aria-hidden="true">→</span>
              </div>
            </RouterLink>

            <div v-else class="lesson-card lesson-card--soon">
              <div class="lesson-card__top">
                <span class="lesson-card__num">{{ item.number }}</span>
                <span class="lesson-card__lock">скоро</span>
              </div>
              <h3 class="lesson-card__title">{{ item.title }}</h3>
              <p class="lesson-card__note">{{ item.note }}</p>
              <div class="lesson-card__foot">
                <span class="lesson-card__hint">у черзі</span>
              </div>
            </div>
          </template>
        </div>
      </template>
      <p class="home-rule">
        Готово занять: <strong>{{ readyCount }} / {{ roadmap.length }}</strong>
      </p>
    </section>

    <section class="home-section">
      <div class="section-head">
        <span class="eyebrow">Стек курсу</span>
        <h2 class="section-head__title">Інструменти та технології</h2>
        <p class="section-head__note">
          Повний розбір кожного інструмента — у репозиторії в теці `technologies/`; тут — короткий
          склад стека за групами.
        </p>
      </div>
      <div class="lesson-grid">
        <div v-for="group in stackGroups" :key="group.id" class="lesson-card lesson-card--soon">
          <div class="lesson-card__top">
            <span class="lesson-card__num">{{ group.label }}</span>
          </div>
          <h3 class="lesson-card__title">{{ group.note }}</h3>
          <p class="lesson-card__note">{{ group.tools.join(' · ') }}</p>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="section-head">
        <span class="eyebrow">Ціна і розклад</span>
        <h2 class="section-head__title">Скільки коштує і коли стартує</h2>
        <p class="section-head__note">
          Ціна взята з конфігурації сторінки курсу на robot_dreams (поле ціни курсу; публічно на
          лендингу показується лише форма реєстрації). Розклад — зі сторінки потоку з датами занять.
        </p>
      </div>
      <div class="lesson-grid">
        <div class="lesson-card lesson-card--soon">
          <div class="lesson-card__top"><span class="lesson-card__num">Ціна курсу</span></div>
          <h3 class="lesson-card__title">{{ priceFormatted }} ₴</h3>
          <p class="lesson-card__note">UAH, повна вартість потоку (без знижок у відкритому доступі).</p>
        </div>
        <div class="lesson-card lesson-card--soon">
          <div class="lesson-card__top"><span class="lesson-card__num">Навантаження</span></div>
          <h3 class="lesson-card__title">≈ {{ pricePerSession.toLocaleString('uk-UA') }} ₴ / заняття</h3>
          <p class="lesson-card__note">
            Або ≈ {{ pricePerContentLesson.toLocaleString('uk-UA') }} ₴ за змістовне заняття (29 без
            Q&amp;A). Початок о {{ course.time }}.
          </p>
        </div>
        <div class="lesson-card lesson-card--soon">
          <div class="lesson-card__top"><span class="lesson-card__num">Розклад потоку</span></div>
          <h3 class="lesson-card__title">{{ course.startDate }} – {{ course.endDate }}</h3>
          <p class="lesson-card__note">
            {{ course.sessions }} занять: {{ course.contentLessons }} змістовних + {{ course.qaSessions }}
            Q&amp;A. Лектор: {{ course.lecturer }}.
          </p>
        </div>
      </div>
      <p class="home-rule">
        Джерела:
        <a :href="course.sourceNew" target="_blank" rel="noopener noreferrer">новий лендинг (9 модулів)</a>
        ·
        <a :href="course.sourceDetailed" target="_blank" rel="noopener noreferrer">сторінка потоку з датами та результатами занять</a>.
        Перед реєстрацією ціну варто підтвердити — вона може змінюватися між потоками.
      </p>
    </section>

    <section class="home-section">
      <div class="how-strip">
        <div v-for="step in formatSteps" :key="step.num" class="how-strip__item">
          <span class="how-strip__num">{{ step.num }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.text }}</p>
        </div>
      </div>
      <p class="home-rule">
        Правило курсу: <strong>кожна знахідка — з доказом і рекомендацією.</strong> {{ course.entry }}
      </p>
    </section>
  </div>
</template>
