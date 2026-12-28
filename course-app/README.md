# PT Atlas

Vue 3 + Vite reader для курсу **Penetration Testing** (robot_dreams, потік 11.01.2027 – 13.05.2027):
31 заняття за детальною програмою потоку — розвідка → сканування → експлуатація вебу/API →
мобільні → хмари → Wi-Fi/LLM → Linux/Windows → Docker/мережі → звіт, співбесіда, презентація.
Глосарій (64 терміни) спільний для всіх занять через inline-посилання на терміни.

На головній сторінці — секції «Стек курсу» (інструменти за групами) та «Розклад потоку»
(дати й час занять; джерела даних — `src/data/course.js`).

## Run

```powershell
npm install
npm run dev
```

Production build:

```powershell
npm run build
npm run preview
```

Hash routing (`/#/lesson/burp-suite-nuclei`), тож `dist/` відкривається з будь-якого static-host без rewrite.

Перевірка цілісності даних (31 урок, slug-відповідність, усі `{{term}}` резолвляться):

```powershell
node verify.mjs
```

Глибина й якість контенту (обсяг, таблиці, коди, квізи — по кожному уроку):

```powershell
node audit.mjs   # таблиця метрик по уроках + середнє
node qa.mjs      # пошук збоїв тексту: невідомі терміни, криві таблиці, латиниця в кирилиці
```

## Structure

```
src/
├── data/
│   ├── course.js          # розклад, стек, формат практики
│   ├── glossary.js        # 64 терміни, категорії, звʼязки
│   └── lessons/
│       ├── lesson-01.js   # заняття 01 (теорія + практика)
│       ├── ...
│       ├── lesson-31.js   # презентація проєктів
│       └── index.js       # реєстр уроків + roadmap із модулями й датами
├── components/            # TermLink, RichText, CodeBlock, Quiz, Checklist, drawer
├── views/                 # Home, Lesson, Glossary
└── style.css              # design tokens + layout (палітра — зелений термінал на базі CV Atlas)
```

## Adding content

- **Term:** додати запис у `src/data/glossary.js`, у текстах уроків посилатися як `{{term-id}}`
  або `{{term-id|display text}}`.
- **Lesson:** додати `lesson-XX.js` із масивами `theory` / `practice` і зареєструвати в
  `src/data/lessons/index.js`. Типи блоків: `h2`, `h3`, `p`, `ul`, `ol`, `callout`, `code`,
  `quiz`, `test`, `checklist`, `table`, `diagram`, `levels`.
- **Рівні глибини:** блок `levels` дає три рівні (beginner → medium → pro) для уроку —
  `tiers: [{ level, tag, summary, points: [...] }]`, рівно 3 елементи. Ставиться секцією
  `h2#levels` перед блоком `quiz`.
- Inline-синтаксис у `p`, `ul`, `ol`, callouts, quiz і комірках таблиць:
  `{{term}}`, `**bold**`, `` `code` ``, `[label](https://url)`.
  Уважність: літеральні `{{` у тексті треба уникати (RichText сприймає їх як посилання на термін) —
  натомість писати словами або в code-блоках.

## Design

- Type: Unbounded (display), Manrope (body), JetBrains Mono (labels/code) — як у CV Atlas.
- Palette: світлий «radar-paper», темний рейл, зелений акцент (terminal green), бурштиновий
  вторинний акцент.
- Терміни в текстах підкреслені пунктиром: hover показує tooltip-картку, клік відкриває бічну панель.
