export default {
  number: '09',
  slug: 'ssrf-xxe',
  title: 'SSRF, XXE attacks',
  subtitle: 'Сервер робить запит туди, куди скаже атакуючий; парсер XML довантажує зовнішні сутності',
  eyebrow: 'Модуль 03 · Вебзастосунки',
  time: '08.02.2027 · 19:30',
  source: 'robot_dreams, заняття 09 · потік 2027',
  tags: ['SSRF', 'XXE', 'cloud metadata', 'Blind'],
  result:
    'Підтверджені SSRF (внутрішній сервіс/маяк) і XXE (читання лабораторного файлу) з рекомендаціями захисту.',
  theory: [
    { type: 'h2', id: 'why', text: 'Навіщо це заняття' },
    {
      type: 'p',
      text: 'Обидві атаки використовують сервер проти нього самого: {{ssrf|SSRF}} змушує сервер запитувати адреси атакуючого, {{xxe|XXE}} — парсер XML читати файли й довантажувати сутності. Класичний ланцюг веде до хмарних ключів і RCE.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Підтверджуєте SSRF (відповідь внутрішнього сервісу або маяк) і XXE (файл), називаєте захисти обох.',
    },
    { type: 'h2', id: 'ssrf', text: 'SSRF: механіка і варіанти' },
    {
      type: 'table',
      head: ['Варіант', 'Що робить', 'Як підтвердити', 'Куди веде'],
      rows: [
        ['Basic SSRF', 'Сервер виконує GET на вказаний URL', 'Відповідь внутрішнього сервісу', 'Внутрішні API, бази, панелі'],
        ['Blind SSRF', 'Відповідь не повертається', 'Маяк (свій HTTP-слухач) або таймінг', 'Підтвердження каналу'],
        ['SSRF → IMDS', 'Запит на 169.254.169.254', 'Відповідь метаданих інстансу', 'Тимчасові ключі ролі AWS/Azure/GCP'],
        ['File-scheme', '`file://`, `dict://`, `gopher://`', 'Читання локальних файлів/взаємодія з сервісами', 'Локальні дані, Redis (RCE-ланцюг)'],
      ],
    },
    {
      type: 'code',
      lang: 'bash',
      code: `# виявлення: підніміть свій слухач у лабораторній мережі
nc -lvnp 8000

# у параметрі URL лабораторії (fetch/import/avatar):
http://<your-lab-ip>:8000/ssrf-ping

# у відповіді сервера або в логах слухача — доказ виконання запиту`,
    },
    {
      type: 'p',
      text: 'Обходи фільтрів — окрема тема: десяткове подання IP (2130706433), редиректи на внутрішню адресу, DNS-rebinding. Головне для курсу — розуміти, чому «перевіряти початок рядка» не працює: адреса резолвиться після перевірки.',
    },
    { type: 'h2', id: 'xxe', text: 'XXE: сутності, яких не мало бути' },
    {
      type: 'code',
      lang: 'xml',
      code: `<?xml version="1.0"?>
<!DOCTYPE lab [
  <!ENTITY xxe SYSTEM "file:///etc/passwd">
]>
<lab>
  <name>&xxe;</name>
</lab>`,
    },
    {
      type: 'p',
      text: 'Парсер підставляє вміст файлу в документ — це «простий» XXE. Розвитки: SSRF через XML (зовнішня сутність як URL), DoS «billion laughs» (вкладені сутності), OOB-ексфільтрація (дані в піддомен атакуючого через помилки парсера).',
    },
    {
      type: 'table',
      head: ['Парсер/мова', 'Небезпечний режим', 'Безпечний режим', 'Де перевіряти'],
      rows: [
        ['Java (DocumentBuilder)', 'DTD увімкнено', '`setFeature(".../disallow-doctype-decl", true)`', 'Код/конфіг парсера'],
        ['Python (lxml)', '`resolve_entities=True` (за замовч.)', '`resolve_entities=False`', 'Виклики `etree.parse`'],
        ['PHP (libxml)', 'LIBXML_NOENT', 'Без NOENT + `libxml_disable_entity_loader`', 'Виклики XML-парсингу'],
        ['.NET (XmlDocument)', 'XmlResolver активний', '`XmlResolver = null`', 'Читання XML ззовні'],
      ],
    },
    { type: 'h2', id: 'impact', text: 'Вплив і чому severity високий' },
    {
      type: 'ul',
      items: [
        '**SSRF у хмарі** → метадані → тимчасові ключі → доступ до S3/IAM (модуль 05).',
        '**SSRF як підстава для підриву периметра:** внутрішні сервіси без автентифікації (Redis, admin-API).',
        '**XXE** → читання секретів, SSRF-канал, DoS; у сучасних стеках рідше, але критично там, де є XML-обмін (SOAP, банківські системи).',
      ],
    },
    {
      type: 'callout', tone: 'warn', title: 'SSRF → метадані → ключі',
      text: 'Найвідоміший ланцюг: застосунок на EC2 через SSRF читає IMDS і віддає ключі ролі інстансу. У звіті це Critical навіть без «класичного» RCE — бо дає повний доступ до хмарного акаунта.',
    },
    { type: 'h2', id: 'mistakes', text: 'Типові помилки' },
    {
      type: 'ul',
      items: [
        '**Валідація префікса URL** як захист — обходиться редиректом/DNS.',
        '**Ігнорування blind-варіантів** — реальні SSRF часто без відповіді.',
        '**Забути про IMDSv2** — сучасні хмарні цілі вимагають токена, і «простий» SSRF може не спрацювати.',
        '**Перевіряти лише XML-ендпоінти** — XXE буває у SVG, DOCX, RSS, SOAP-заголовках.',
      ],
    },
    { type: 'h2', id: 'quiz', text: 'Перевірка розуміння' },
    {
      type: 'quiz',
      items: [
        { q: 'Чому SSRF страшний саме в хмарі?', a: 'Сервер сам ходить у метадані інстансу (169.254.169.254) і віддає тимчасові ключі ролі — периметр обійдено зсередини.' },
        { q: 'Blind SSRF — як підтвердити?', a: 'Маяком (контрольований сервер фіксує запит) або поведінкою в часі/помилках.' },
        { q: 'Що забороняють у парсерах проти XXE?', a: 'DTD і зовнішні сутності (SYSTEM/PUBLIC) — парсер не повинен довантажувати файли/мережу.' },
        { q: 'Чому `startsWith("https://good")` не захист?', a: 'Редирект із хорошого домену веде всередину; потрібен allowlist після резолву/редиректу й заборона приватних адрес.' },
        { q: 'Яка роль IMDSv2?', a: 'Вимагає токен для доступу до метаданих — «простий» SSRF без можливості встановити заголовок не працює.' },
        { q: 'Назвіть два розвитки XXE поза читанням файлів.', a: 'SSRF через зовнішню сутність і DoS (billion laughs) / OOB-ексфільтрація.' },
      ],
    },
    { type: 'h2', id: 'interview', text: 'Питання на співбесіді' },
    {
      type: 'quiz',
      items: [
        { q: '«Як ви перевіряєте SSRF?»', a: 'Маяк → внутрішні адреси → метадані; фіксувати схему, параметр і резолв.' },
        { q: '«Як захистити застосунок від SSRF?»', a: 'Allowlist доменів/протоколів, заборона приватних адрес після резолву, IMDSv2, окремий egress-проксі.' },
      ],
    },
    { type: 'h2', id: 'sources', text: 'Джерела' },
    {
      type: 'ul',
      items: [
        'PortSwigger Academy: SSRF — [portswigger.net/web-security/ssrf](https://portswigger.net/web-security/ssrf).',
        'PortSwigger Academy: XXE — [portswigger.net/web-security/xxe](https://portswigger.net/web-security/xxe).',
        'OWASP SSRF Prevention Cheat Sheet — [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).',
        'robot_dreams, заняття 09 «SSRF, XXE attacks».',
      ],
    },
    { type: 'h2', id: 'artifact', text: 'Артефакт заняття' },
    {
      type: 'callout',
      tone: 'note',
      title: 'Що здати',
      text: 'SSRF-доказ (маяк/внутрішній сервіс) + XXE-доказ (файл) і рекомендації захисту обох класів.',
    },
  ],
  practice: [
    { type: 'h2', id: 'goal', text: 'Мета практики' },
    {
      type: 'p',
      text: 'Підтвердити обидві атаки в лабораторії та зафіксувати докази для звіту.',
    },
    { type: 'h2', id: 'prep', text: 'Передумови' },
    {
      type: 'ul',
      items: [
        'Burp; лабораторії SSRF/XXE (PortSwigger або контур курсу).',
        'Слухач-маяк (Burp Collaborator або `nc -l`).',
      ],
    },
    { type: 'h2', id: 'steps', text: 'Покроково' },
    { type: 'h3', text: '1. SSRF-маяк' },
    {
      type: 'code',
      lang: 'bash',
      code: `nc -lvnp 8000
# у параметрі URL лабораторії: http://<lab-ip>:8000/ping
# у Repeater бачимо відповідь/помилку; у nc — факт запиту`,
    },
    { type: 'h3', text: '2. XXE-читання' },
    {
      type: 'code',
      lang: 'xml',
      code: `<?xml version="1.0"?>
<!DOCTYPE lab [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>
<lab>&xxe;</lab>`,
    },
    { type: 'h3', text: '3. Захист у звіті' },
    {
      type: 'p',
      text: 'Для кожного — точна конфігурація фікса (allowlist/IMDSv2; вимкнення DTD).',
    },
    { type: 'h2', id: 'verify', text: 'Як перевірити результат' },
    {
      type: 'ul',
      items: [
        'Маяк зафіксував запит (IP/час/шлях).',
        'XXE віддав вміст саме того файлу, що в документі.',
        'Обидва докази збережені у artifacts/.',
      ],
    },
    { type: 'h2', id: 'checklist', text: 'Чекліст' },
    {
      type: 'checklist',
      items: [
        'SSRF підтверджено маяком/відповіддю.',
        'XXE підтверджено читанням файлу.',
        'Захисти описані точними конфігураціями.',
      ],
    },
    { type: 'h2', id: 'deliver', text: 'Що здати' },
    {
      type: 'p',
      text: 'Два докази (лог/відповідь) + рекомендації за класами.',
    },
    { type: 'h2', id: 'success', text: 'Критерії успіху' },
    {
      type: 'ul',
      items: [
        'Пояснюєте ланцюг SSRF → IMDS → ключі.',
        'Показуєте, чому фільтр префіксів не рятує.',
        'Знаєте, де шукати XXE, крім «явного XML».',
      ],
    },
  ],
}
