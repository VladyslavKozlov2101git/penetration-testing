export default {
  number: '07',
  slug: 'burp-suite-nuclei',
  title: 'Налаштування Burp Suite і знайомство з Nuclei',
  subtitle: 'Proxy, Repeater, Intruder, Sequencer і швидке сканування YAML-шаблонами з ручною валідацією',
  eyebrow: 'Модуль 03 · Вебзастосунки',
  time: '01.02.2027 · 19:30',
  source: 'robot_dreams, заняття 07 · потік 2027',
  tags: ['Burp Suite', 'Nuclei', 'Proxy', 'Repeater', 'Intruder'],
  result:
    'Проксі-ланцюг браузер↔Burp↔ціль працює, цикл Proxy→Repeater освоєно, Nuclei-скан проаналізовано й провалідовано вручну.',
  theory: [
    { type: 'h2', id: 'why', text: 'Навіщо це заняття' },
    {
      type: 'p',
      text: 'Майже кожна веб-атака модуля 03 виконується через {{burp-suite|Burp Suite}}. Він стоїть між браузером і ціллю і дає контроль над кожним байтом HTTP-запиту. {{nuclei|Nuclei}} додає швидку автоматику відомих проблем — але знахідки сканера валідуються тут же, у Burp.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Проксі налаштовано (включно з CA-сертифікатом), історія трафіку читається, запит іде в Repeater, Nuclei-скан розібрано й провалідовано.',
    },
    { type: 'h2', id: 'modules', text: 'Модулі Burp і для чого кожен' },
    {
      type: 'table',
      head: ['Модуль', 'Що робить', 'Де в курсі', 'Типова дія'],
      rows: [
        ['Proxy + HTTP history', 'Перехоплення й журнал трафіку', 'Кожне заняття', 'Знайти й відтворити запит'],
        ['Repeater', 'Ручне повторення одного запиту', '08–16', 'Змінити параметр і порівняти відповідь'],
        ['Intruder', 'Параметризований перебір', '11, 15, 16', 'Перебір ID обʼєктів, значень параметра'],
        ['Scanner (Pro)', 'Активне сканування', '07 (огляд)', 'Швидкий прогін відомих класів'],
        ['Decoder', 'Кодування/декодування', '11, 16', 'Розібрати токен/параметр base64'],
        ['Sequencer', 'Аналіз випадковості токенів', '07 (огляд)', 'Перевірити ентропію сесійного/CSRF-токена'],
      ],
    },
    {
      type: 'callout',
      tone: 'warn',
      title: 'Проксі без CA-сертифіката = половина роботи',
      text: 'Без довіри до CA Burp HTTPS-цілі не відкриються, а редиректи/токени будуть «зламані». Встановлення сертифіката — пункт заняття, не дрібниця.',
    },
    {
      type: 'diagram',
      kind: 'sequence',
      caption: 'Burp як MITM-проксі для HTTPS: браузер довіряє CA Burp, тому Burp бачить запит у відкритому вигляді й окремо встановлює TLS із ціллю.',
      actors: ['Браузер тестера', 'Burp :8080', 'Ціль shop.lab'],
      steps: [
        { from: 0, to: 1, label: 'CONNECT shop.lab:443' },
        { from: 1, to: 0, label: 'сертифікат shop.lab, підписаний CA Burp', dashed: true, tone: 'm' },
        { from: 0, to: 1, label: 'HTTP-запит усередині TLS до Burp' },
        { from: 1, to: 1, label: 'Intercept / HTTP history / → Repeater', tone: 'a' },
        { from: 1, to: 2, label: 'окреме TLS-зʼєднання, запит (можна змінити)', tone: 'd' },
        { from: 2, to: 1, label: 'відповідь', dashed: true },
        { from: 1, to: 0, label: 'відповідь у браузер', dashed: true },
      ],
    },
    { type: 'h2', id: 'nuclei', text: 'Nuclei: шаблон як контракт' },
    {
      type: 'p',
      text: 'Шаблон Nuclei — YAML із запитом і умовами спрацювання (matchers). Це робить перевірки читабельними й такими, що версіонуються в git. Сила — у швидкості та свіжості (нові CVE закриваються шаблонами за дні); слабкість — бачить лише покрите шаблонами й дає хибнопозитиви.',
    },
    {
      type: 'code',
      lang: 'yaml',
      code: `id: lab-detect-tech
info:
  name: Lab tech detect
  severity: info
http:                 # у Nuclei v3; старий ключ requests: застарів
  - method: GET
    path:
      - "{{BaseURL}}/"
    matchers:
      - type: word
        words:
          - "lab-app"   # маркер лабораторного застосунку
        part: body`,
    },
    {
      type: 'p',
      text: 'Цей мінімальний шаблон показує структуру: `id`, `info.severity`, запит і `matchers`. У реальній роботі ви частіше використовуєте готові шаблони (`-tags cve`, `-severity high`), а власні пишете під специфіку цілі.',
    },
    { type: 'h2', id: 'workflow', text: 'Робочий цикл: сканер → валідація' },
    {
      type: 'table',
      head: ['Крок', 'Інструмент', 'Що отримуємо', 'Що НЕ робимо'],
      rows: [
        ['Широкий прогін', 'Nuclei (шаблони за severity)', 'Список кандидатів', 'Не віримо без підтвердження'],
        ['Відбір', 'Фільтр за severity/тегами', 'Топ-кандидати', 'Не гортаємо 500 info-рядків'],
        ['Валідація', 'Burp Repeater', 'Підтверджена/хибна знахідка', 'Не копіюємо вивід сканера у звіт'],
        ['Фіксація', 'notes/template.md', 'Доказ + вплив', 'Не втрачаємо запит'],
      ],
    },
    {
      type: 'diagram',
      kind: 'flow',
      caption: 'Від сирого виводу сканера до знахідки: у звіт потрапляє лише те, що пройшло ручну валідацію в Burp.',
      nodes: [
        { label: 'Nuclei', sub: 'шаблони за severity, -o файл', tone: 'k' },
        { label: 'Відбір', sub: 'critical/high/medium, без info-шуму', edge: 'кандидати' },
        { label: 'Repeater', sub: 'відтворення запиту вручну', edge: 'топ-N' },
        { label: 'Вердикт', sub: 'підтверджено / FP / потрібен контекст' },
        { label: 'Знахідка', sub: 'доказ + вплив + рекомендація' },
      ],
    },
    { type: 'h3', text: 'Розібраний приклад: від рядка Nuclei до вердикту' },
    {
      type: 'p',
      text: 'Nuclei видає рядки у форматі `[template-id] [протокол] [severity] URL`. Беремо кандидата `git-config`, відтворюємо його в Repeater і дивимось, чи справді віддається вміст `.git`. Друга знахідка лишається інформаційною: відсутній заголовок — не вразливість сам по собі.',
    },
    {
      type: 'code',
      lang: 'text',
      code: `$ nuclei -u https://shop.lab -severity medium,info -o artifacts/nuclei-lab.txt
[INF] Templates loaded for current scan: 3874
[INF] Targets loaded for current scan: 1
[git-config] [http] [medium] https://shop.lab/.git/config
[http-missing-security-headers:content-security-policy] [http] [info] https://shop.lab
[INF] Scan completed. 2 matches found.

# [git-config]  -> кандидат: валідуємо в Repeater
# [...:content-security-policy] -> лише рекомендація hardening, не вразливість`,
    },
    {
      type: 'code',
      lang: 'http',
      code: `GET /.git/config HTTP/1.1
Host: shop.lab

HTTP/1.1 200 OK
Server: nginx/1.18.0
Content-Type: application/octet-stream

[core]
	repositoryformatversion = 0
	filemode = true
	bare = false
[remote "origin"]
	url = git@gitlab.shop.lab:dev/shop-backend.git

# Вердикт: ПІДТВЕРДЖЕНО. Доступний каталог .git -> можна відновити
# вихідний код і, можливо, секрети з історії комітів. Severity: High.`,
    },
    {
      type: 'callout',
      tone: 'case',
      title: 'Реальний кейс · Log4Shell, CVE-2021-44228, 2021',
      text: 'У грудні 2021 року вразливість у бібліотеці Log4j дала віддалене виконання коду через рядок `${jndi:ldap://…}` у будь-якому полі, що потрапляло в лог. Відповідь сервера при цьому не змінювалась: виявлення вимагало out-of-band-каналу (Burp Collaborator, interactsh у Nuclei), який фіксує DNS- чи LDAP-запит від цілі. Урок для пентестера: «сканер нічого не знайшов» не означає «вразливості немає»; сліпі класи перевіряються лише з OAST-каналом.',
    },
    { type: 'h2', id: 'mistakes', text: 'Типові помилки' },
    {
      type: 'ul',
      items: [
        '**Забути Scope у Burp** — історія переповнюється шумом, а випадково можна смикнути чужу ціль.',
        '**Ганяти Intruder без обмежень** — заблокувати акаунт/сервіс лабораторії або вийти за скоуп.',
        '**Вірити Nuclei на слово** — хибнопозитиви трапляються постійно; валідація обовʼязкова.',
        '**Працювати з Community-версією як з Pro** — ліміти Intruder і відсутність сканера враховуйте в плані.',
      ],
    },
    { type: 'h2', id: 'levels', text: 'Рівні глибини: beginner → medium → pro' },
    {
      type: 'levels',
      tiers: [
        {
          level: 'Beginner',
          tag: 'зрозуміти',
          summary: 'Поставити проксі між браузером і сервером, щоб бачити й змінювати кожен запит.',
          points: [
            '{{burp-suite|Burp Suite}} Proxy перехоплює трафік; Repeater дає вручну переслати й змінити один запит.',
            'Сертифікат Burp у браузері — обовʼязковий крок, інакше HTTPS-трафік не читається.',
            '{{nuclei|Nuclei}} швидко прганяє застосунок шаблонами відомих проблем — це перший широкий зріз.',
            'Правило: спершу зрозумій запит у Repeater, потім автоматизуй — не навпаки.',
          ],
        },
        {
          level: 'Medium',
          tag: 'застосувати',
          summary: 'Користуватися всім робочим процесом Burp і писати власні шаблони Nuclei.',
          points: [
            'Intruder перебирає значення (Sniper/Cluster bomb) для фаззингу й брутфорсу параметрів.',
            'Scope, Target sitemap і фільтри тримають фокус лише на дозволених хостах.',
            'YAML-шаблони Nuclei (`matchers`, `extractors`) описують власні перевірки під конкретний застосунок.',
            'Match-and-replace і macros у Burp автоматизують повторювані зміни (токени, заголовки) між запитами.',
          ],
        },
        {
          level: 'Pro',
          tag: 'майстерність',
          summary: 'Масштабувати пошук із мінімумом шуму й точними, перевіреними шаблонами.',
          points: [
            'Burp Collaborator ловить out-of-band взаємодії (DNS/HTTP) — так доводять «сліпі» {{ssrf|SSRF}} і {{rce|RCE}}.',
            'Пишіть Nuclei-шаблони з точними matcher-ами, щоб прибрати хибні спрацювання — шум убиває довіру до звіту.',
            'Burp-розширення (BApp, власні на Montoya API) додають логіку, якої немає «з коробки».',
            'Тюніть rate/concurrency: агресивний скан кладе прод і палить вас в WAF швидше за будь-що інше.',
          ],
        },
      ],
    },
    { type: 'h2', id: 'quiz', text: 'Перевірка розуміння' },
    {
      type: 'quiz',
      items: [
        { q: 'Для чого запит з історії Proxy відправляють у Repeater?', a: 'Щоб вручну змінювати параметри/заголовки/токени й спостерігати відповідь — базова техніка тестування.' },
        { q: 'Repeater проти Intruder?', a: 'Repeater — разова ручна модифікація; Intruder — автоматизований перебір одного параметра багатьма значеннями.' },
        { q: 'Що описує шаблон Nuclei?', a: 'Запит(-и) і matchers (статус/тіло/заголовки/regex) + info з severity.' },
        { q: 'Чому без CA Burp не працює HTTPS?', a: 'Браузер не довіряє самопідписаному сертифікату проксі; CA треба встановити в довірені.' },
        { q: 'Який порядок роботи зі сканером?', a: 'Широкий прогін → відбір за severity → ручна валідація → фіксація доказу.' },
        { q: 'Що таке Sequencer і коли він потрібен?', a: 'Аналіз ентропії токенів (сесійних/CSRF): оцінка, чи можна їх передбачити.' },
      ],
    },
    { type: 'h2', id: 'test', text: 'Тест' },
    {
      type: 'test',
      items: [
        {
          q: 'Після налаштування проксі браузер показує `SEC_ERROR_UNKNOWN_ISSUER` на HTTPS-сторінці лабораторії. Що зробити?',
          options: [
            'Перевести ціль з HTTPS на HTTP на час тестів',
            'Імпортувати CA Burp у довірені центри браузера',
            'Змінити порт слухача Burp з 8080 на 443',
            'Увімкнути в Burp режим Invisible proxying для слухача',
          ],
          answer: 1,
          explain: 'Помилка означає, що браузер не довіряє видавцю сертифіката, який підставив Burp: CA завантажують з `http://burpsuite` і імпортують у довірені. Порт чи invisible-режим на довіру не впливають.',
        },
        {
          q: 'Потрібно перевірити 500 значень `orderId`, щоб знайти чужі замовлення (IDOR). Який модуль Burp?',
          options: [
            'Repeater з ручною зміною orderId',
            'Sequencer для аналізу значень orderId',
            'Intruder: Numbers-payload 1–500',
            'Comparer для порівняння відповідей',
          ],
          answer: 2,
          explain: 'Intruder автоматизує перебір одного параметра. Repeater — для ручних одиничних змін, Sequencer аналізує випадковість токенів, а не доступ.',
        },
        {
          q: 'Що означає в шаблоні Nuclei блок `matchers: - type: word, words: ["lab-app"], part: body`?',
          options: [
            'Спрацює, якщо в тілі відповіді є lab-app',
            'Nuclei надішле рядок lab-app у тілі запиту',
            'Спрацює, якщо lab-app є в заголовках запиту',
            'Відповіді з рядком lab-app буде відкинуто',
          ],
          answer: 0,
          explain: 'matchers перевіряють відповідь; `part: body` обмежує пошук тілом. Запит описується окремо в `method`/`path`.',
        },
        {
          q: 'Nuclei повідомив `[CVE-XXXX] [http] [critical]`, але в Repeater той самий запит повертає 404 і стандартну сторінку. Ваш вердикт?',
          options: [
            'Critical: шаблон сканера вже підтвердив цю знахідку',
            'Видалити рядок з виводу, щоб не засмічувати звіт',
            'Підтверджено: шаблон для цієї CVE зовсім новий',
            'Ймовірний FP: перевірити matcher, задокументувати',
          ],
          answer: 3,
          explain: 'Без відтворення знахідки немає. Але FP теж документується: це показує замовнику, що кандидат перевірено, і дає змогу оновити шаблон.',
        },
        {
          q: 'В історії Burp тисячі запитів до CDN, аналітики й сторонніх API. Що налаштувати першим?',
          options: [
            'Target → Scope: лише лабораторний хост',
            'Збільшити памʼять JVM для Burp до 8 ГБ',
            'Вимкнути Intercept, щоб не перехоплювати шум',
            'Очищати HTTP history щогодини вручну',
          ],
          answer: 0,
          explain: 'Scope прибирає шум і захищає від випадкових запитів до сторонніх систем. Вимкнений Intercept не зменшує обсяг історії.',
        },
      ],
    },
    { type: 'h2', id: 'interview', text: 'Питання на співбесіді' },
    {
      type: 'quiz',
      items: [
        { q: '«Опишіть ваш робочий процес у Burp»', a: 'Scope → обхід застосунку → історія → Repeater для гіпотез → Intruder для переборів → фіксація доказів.' },
        { q: '«Чому ви не вірите сканеру?»', a: 'Хибнопозитиви й відсутність контексту: сканер не знає бізнес-логіки, тому кожна знахідка валідується вручну.' },
      ],
    },
    { type: 'h2', id: 'sources', text: 'Джерела' },
    {
      type: 'ul',
      items: [
        'PortSwigger Academy — [portswigger.net/web-security](https://portswigger.net/web-security).',
        'Nuclei docs — [docs.projectdiscovery.io](https://docs.projectdiscovery.io/tools/nuclei/overview).',
        'robot_dreams, заняття 07 «Налаштування Burp-Suite і знайомство з Nuclei».',
      ],
    },
    { type: 'h2', id: 'artifact', text: 'Артефакт заняття' },
    {
      type: 'callout',
      tone: 'note',
      title: 'Що здати',
      text: 'Настроєний Burp (скрін Proxy/CA), перший збережений запит у Repeater, Nuclei-звіт + таблиця валідації.',
    },
  ],
  practice: [
    { type: 'h2', id: 'goal', text: 'Мета практики' },
    {
      type: 'p',
      text: 'Налаштувати проксі-ланцюг, освоїти цикл Proxy→Repeater та прогнати Nuclei з ручною валідацією знахідок.',
    },
    { type: 'h2', id: 'prep', text: 'Передумови' },
    {
      type: 'ul',
      items: ['Burp Community; браузер з налаштуванням проксі.', 'Лабораторний застосунок із заняття 06.'],
    },
    { type: 'h2', id: 'steps', text: 'Покроково' },
    { type: 'h3', text: '1. Проксі й сертифікат' },
    {
      type: 'p',
      text: 'Увімкніть Intercept, у браузері вкажіть проксі Burp, встановіть CA-сертифікат Burp. Перевірте: HTTPS-сторінка лабораторії відкривається, у Proxy → HTTP history видно запити.',
    },
    { type: 'h3', text: '2. Scope і перший Repeater' },
    {
      type: 'code',
      lang: 'bash',
      code: `# Target -> Scope -> Add: лише лабораторний хост
# у HTTP history: правий клік -> Send to Repeater
# змініть параметр у Repeater і порівняйте відповідь`,
    },
    { type: 'h3', text: '3. Nuclei: широкий прогін' },
    {
      type: 'code',
      lang: 'bash',
      code: `nuclei -u http://<lab-host> -severity critical,high,medium -o artifacts/nuclei-lab.txt

# -u ціль, -severity відбір за серйозністю, -o файл доказів
# -update-templates перед прогоном — свіжі перевірки`,
    },
    { type: 'h3', text: '4. Валідація кожної знахідки' },
    {
      type: 'p',
      text: 'Для кожного рядка — відтворення в Repeater: підтверджено / хибнопозитив / потребує контексту. Висновок пишіть одним рядком у таблицю.',
    },
    { type: 'h2', id: 'verify', text: 'Як перевірити результат' },
    {
      type: 'ul',
      items: [
        'Історія містить лише скоуп-цілі.',
        'Кожна Nuclei-знахідка має вердикт із доказом у Repeater.',
        'Скрін налаштувань проксі збережено як доказ конфігурації.',
      ],
    },
    { type: 'h2', id: 'checklist', text: 'Чекліст' },
    {
      type: 'checklist',
      items: [
        'Проксі браузера → Burp працює, HTTPS довіряється.',
        'Scope налаштовано.',
        'Intercept і HTTP history читаються.',
        'Запит відправлено в Repeater і модифіковано.',
        'Nuclei прогнано; знахідки провалідовано.',
      ],
    },
    { type: 'h2', id: 'deliver', text: 'Що здати' },
    {
      type: 'p',
      text: 'Файл Nuclei-виведення + таблиця валідації (знахідка → вердикт → доказ у Burp).',
    },
    { type: 'h2', id: 'success', text: 'Критерії успіху' },
    {
      type: 'ul',
      items: [
        'Вільний цикл Proxy → Repeater → Intruder без підказок.',
        'Пояснюєте, що таке шаблон Nuclei і чому сканер не є доказом.',
        'Працюєте лише в межах скоупу.',
      ],
    },
  ],
}
