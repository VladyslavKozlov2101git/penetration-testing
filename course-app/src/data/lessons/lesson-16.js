export default {
  number: '16',
  slug: 'jwt-oauth-api',
  title: 'Атаки на JWT; OAuth і неправильні налаштування API',
  subtitle: 'Структура й підробка токенів, флоу OAuth, BOLA та mass assignment у API',
  eyebrow: 'Модуль 03 · Вебзастосунки',
  time: '04.03.2027 · 19:30',
  source: 'robot_dreams, заняття 16 · потік 2027',
  tags: ['JWT', 'OAuth', 'API', 'BOLA', 'mass assignment'],
  result:
    'JWT лабораторії розібрано до claim-ів, типові атаки токенів перевірено, знахідки OAuth/API зібрано.',
  theory: [
    { type: 'h2', id: 'why', text: 'Навіщо це заняття' },
    {
      type: 'p',
      text: 'Фінал вебмодуля: сучасний застосунок — це API з токенами. {{jwt|JWT}} несе ідентичність у payload, {{oauth|OAuth}} делегує доступ, а помилки їхніх конфігурацій ({{api-security|API}}) повертають нас до IDOR заняття 15 — уже на токенній поверхні.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Читаєте JWT, перевіряєте валідацію підпису/алгоритму/терміну, проганяєте типові помилки OAuth/API.',
    },
    { type: 'h2', id: 'jwt', text: 'JWT: структура і слабкі місця' },
    {
      type: 'p',
      text: 'Токен = `header.payload.signature`. Payload відкритий кожному — безпека лише в підписі й перевірці. Тому атаки йдуть не «на шифр», а на логіку перевірки.',
    },
    {
      type: 'table',
      head: ['Атака', 'Механізм', 'Ознака вразливості', 'Захист'],
      rows: [
        ['alg:none', 'Підпис відсутній', 'Сервер приймає токен без підпису', 'Allowlist алгоритмів'],
        ['Слабкий HMAC-секрет', 'Підбір ключа за словником', 'Ключ із низькою ентропією', 'Сильний секрет, ротація'],
        ['RS256→HS256', 'Публічний ключ як HMAC-секрет', 'Сервер приймає обидва alg', 'Привʼязка ключа до алгоритму'],
        ['Маніпуляція claim', 'Зміна role/sub без валідації', 'Валідація підпису відсутня', 'Перевірка підпису й ролі на сервері'],
        ['Replay', 'Довгий exp/немає відкликання', 'Токен живе вічно', 'Короткий exp, denylist/jti'],
      ],
    },
    {
      type: 'code',
      lang: 'bash',
      code: `# декодування токена (Burp Decoder або консоль)
echo 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwicm9sZSI6InVzZXIifQ.signature' \\
  | cut -d. -f1-2 | tr '.' '\\n' | base64 -d 2>/dev/null
# header: {"alg":"HS256"}  payload: {"sub":"1","role":"user"}`,
    },
    { type: 'h2', id: 'oauth', text: 'OAuth 2.0: флоу і де ламається' },
    {
      type: 'table',
      head: ['Механізм', 'Що захищає', 'Типова помилка', 'Наслідок'],
      rows: [
        ['Authorization code + PKCE', 'Код привʼязаний до клієнта', 'PKCE відсутній', 'Перехоплення коду'],
        ['state', 'Привʼязка до сесії', 'state не перевіряється', 'CSRF на флоу входу'],
        ['redirect_uri allowlist', 'Куди повертається код', 'Широкий/дикий патерн', 'Витік коду/токена'],
        ['Scopes', 'Обсяг доступу', 'Надмірні скоупи', 'Токен робить більше, ніж треба'],
        ['Implicit flow', '—', 'Токен в URL', 'Витік через історію/логи'],
      ],
    },
    {
      type: 'p',
      text: 'Типова перевірка в лабораторії: зміна `redirect_uri` на контрольований домен, спроба повторного використання коду, перевірка, чи приймається `state` довільним.',
    },
    { type: 'h2', id: 'apisec', text: 'Неправильні налаштування API' },
    {
      type: 'code',
      lang: 'json',
      code: `// mass assignment: клієнт надсилає зайве поле
POST /api/users
{ "email": "new@lab.tld", "role": "admin" }
// сервер масово присвоює тіло обʼєкту -> ескалація

// надмірне повернення: відповідь містить те, що клієнту не треба
{ "id": 5, "email": "...", "internal_notes": "...", "password_hash": "..." }`,
    },
    {
      type: 'ul',
      items: [
        '**BOLA (IDOR в API):** обʼєкт без перевірки власника — заняття 15 у токенному контексті.',
        '**Mass assignment:** сервер приймає поля, яких не має; фікс — явний allowlist полів.',
        '**Надмірні дані:** відповідь віддає більше, ніж потрібно; фікс — DTO/серіалізація.',
        '**Відсутність лімітів:** brute-force/перебір через API; фікс — rate limiting.',
      ],
    },
    {
      type: 'callout', tone: 'warn', title: 'Payload JWT — відкритий',
      text: 'Клієнт бачить усі claim-и. Не кладіть у токен секрети; не довіряйте `role` з токена, якщо сервер не перевіряє його актуальність на своєму боці.',
    },
    {
      type: 'diagram',
      kind: 'flow',
      caption: 'Атаки на JWT бʼють не по шифру, а по логіці перевірки: якщо сервер не звіряє алгоритм і підпис, payload можна переписати.',
      nodes: [
        { label: 'Перехоплення JWT', sub: 'header.payload.signature' },
        { label: 'Зміна header', sub: 'alg:none або RS256->HS256', edge: 'base64-правка' },
        { label: 'Підробка claim', sub: 'role:user -> role:admin', edge: 'без підпису / публ. ключем' },
        { label: 'Сервер не звіряє alg', sub: 'приймає токен', tone: 'd' },
        { label: 'Доступ admin', sub: 'ескалація привілеїв', tone: 'd' },
      ],
      perRow: 3,
    },
    {
      type: 'diagram',
      kind: 'sequence',
      caption: 'OAuth authorization code flow ламається на redirect_uri: широкий патерн дозволяє відвести код авторизації на домен атакуючого.',
      actors: ['Атакуючий', 'Браузер жертви', 'OAuth-сервер'],
      steps: [
        { from: 0, to: 1, label: 'посилання з redirect_uri=attacker.lab', tone: 'm' },
        { from: 1, to: 2, label: 'GET /authorize?...&redirect_uri=attacker.lab' },
        { from: 2, to: 1, label: 'логін + згода, видає code', dashed: true },
        { from: 1, to: 0, label: '302 на attacker.lab?code=...', tone: 'd' },
        { from: 0, to: 2, label: 'обмін code на токен (redirect_uri не звірено)', tone: 'd' },
        { from: 2, to: 0, label: 'access_token видано', dashed: true, tone: 'd' },
      ],
    },
    { type: 'h3', text: 'Розібраний приклад: підробка JWT через alg:none' },
    {
      type: 'p',
      text: 'Декодуємо токен і бачимо `alg:RS256`. Якщо сервер не привʼязує алгоритм до ключа, спроба `alg:none` (підпис порожній) або заміна claim без підпису покаже, чи перевіряється валідність. Нижче `jwt_tool` генерує варіант із `role:admin` і порожнім підписом — сервер його приймає.',
    },
    {
      type: 'code',
      lang: 'bash',
      code: `# Декодуємо header.payload (без перевірки підпису)
echo 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5OSIsInJvbGUiOiJ1c2VyIn0.SIG' \\
  | cut -d. -f1-2 | tr '.' '\\n' | base64 -d 2>/dev/null
# {"alg":"RS256","typ":"JWT"}
# {"sub":"99","role":"user"}

# Генеруємо варіанти alg:none і підміняємо role
python3 jwt_tool.py <token> -X a -pc role -pv admin
# [+] eyJhbGciOiJub25lIn0.eyJzdWIiOiI5OSIsInJvbGUiOiJhZG1pbiJ9.
#     header {"alg":"none"}  payload role=admin  signature порожній

# Відправляємо підроблений токен
curl https://api.app.lab/me -H 'Authorization: Bearer eyJhbGciOiJub25lIn0.eyJzdWIiOiI5OSIsInJvbGUiOiJhZG1pbiJ9.'
# HTTP/1.1 200 {"sub":"99","role":"admin"}  <- прийнято = валідацію зламано`,
    },
    {
      type: 'callout',
      tone: 'case',
      title: 'Реальний кейс · Facebook «View As», 2018',
      text: 'У вересні 2018 Facebook розкрив ланцюг із трьох помилок у функції «View As», що дозволяв згенерувати дійсний access-токен іншого користувача. За офіційними даними, зловмисники викрали токени приблизно 30 млн акаунтів до виявлення. Урок для пентестера: токени — це ключі доступу, тож будь-яка точка, що їх видає чи перевіряє зі слабкою логікою, масштабує компрометацію одного акаунта на мільйони.',
    },
    { type: 'h2', id: 'levels', text: 'Рівні глибини: beginner → medium → pro' },
    {
      type: 'levels',
      tiers: [
        {
          level: 'Beginner',
          tag: 'зрозуміти',
          summary: 'Зрозуміти, що JWT — це підписаний токен, а OAuth — протокол делегування доступу.',
          points: [
            '{{jwt|JWT}} складається з header.payload.signature; підпис гарантує, що токен не підробили.',
            'Класична помилка — `alg: none` або слабкий секрет: тоді підпис підробляється тривіально.',
            '{{oauth|OAuth}} видає токени від імені користувача; плутанина токена й ідентичності — джерело багів.',
            '{{api-security|Безпека API}}: головні класи — BOLA (той самий {{idor|IDOR}}) і mass assignment.',
          ],
        },
        {
          level: 'Medium',
          tag: 'застосувати',
          summary: 'Атакувати токени й типові помилки конфігурації API.',
          points: [
            'JWT-атаки: `alg:none`, заміна RS256→HS256 з публічним ключем як секретом, брут слабкого HMAC (`hashcat`).',
            'BOLA: зміна `userId`/`objectId` у REST/GraphQL віддає чужі обʼєкти — тестуйте кожен ендпоінт.',
            'OAuth: відкритий `redirect_uri`, крадіжка `code`, CSRF через відсутній `state`.',
            'Перевіряйте термін дії, `aud`, `iss` і відкликання — часто їх не валідують зовсім.',
          ],
        },
        {
          level: 'Pro',
          tag: 'майстерність',
          summary: 'Будувати ланцюги захоплення акаунтів через делегування й токени.',
          points: [
            'JWT `kid`-інʼєкція (path traversal/SQLi у виборі ключа) або `jku`/`x5u` на ваш ключ підробляє підпис.',
            'OAuth account takeover: redirect-ланцюги, token leakage через referer, consent phishing на зайві scope.',
            'GraphQL-специфіка: інтроспекція, батчинг для брутфорсу, вкладені запити як DoS.',
            '{{remediation|Виправлення}}: фіксований алгоритм, перевірка власника й scope на сервері, allowlist для redirect_uri, короткі токени.',
          ],
        },
      ],
    },
    { type: 'h2', id: 'quiz', text: 'Перевірка розуміння' },
    {
      type: 'quiz',
      items: [
        { q: 'Що означає alg:none?', a: 'Токен без підпису; сервер, що його приймає, вірить payload без перевірки.' },
        { q: 'RS256→HS256 confusion одним реченням?', a: 'Сервер приймає HS256 тим самим ключем, що публічний ключ RSA — атакуючий підписує сам публічним.' },
        { q: 'Навіщо OAuth state і PKCE?', a: 'state звʼязує запит із сесією, PKCE привʼязує код до клієнта.' },
        { q: 'Mass assignment — приклад поля?', a: '`"role":"admin"` у тілі реєстрації; сервер присвоює всі поля без фільтра.' },
        { q: 'Чому payload JWT не місце для секретів?', a: 'Він лише base64 — читається будь-ким без ключа.' },
        { q: 'Як виявити надмірне повернення даних?', a: 'Порівняти відповідь API з тим, що реально показує клієнт; зайве — знахідка.' },
      ],
    },
    { type: 'h2', id: 'test', text: 'Тест' },
    {
      type: 'test',
      items: [
        {
          q: 'Токен має header `{"alg":"none"}`, payload `role:admin` і порожній підпис. Яка це атака і коли вона спрацьовує?',
          options: [
            'RS256->HS256 плутанина ключів',
            'alg:none без перевірки підпису',
            'Replay перехопленого токена сесії',
            'Mass assignment у тілі реєстрації',
          ],
          answer: 1,
          explain: 'Порожній `alg` і відсутній підпис — це alg:none. Працює лише там, де сервер не має allowlist алгоритмів і довіряє payload без підпису.',
        },
        {
          q: 'В атаці RS256->HS256 confusion що атакуючий використовує як секрет для HMAC?',
          options: [
            'Приватний ключ RSA сервера',
            'Випадковий рядок байтів',
            'Публічний ключ RSA сервера',
            'Пароль цільового користувача',
          ],
          answer: 2,
          explain: 'Публічний ключ відомий усім; якщо сервер приймає HS256 тим самим ключем, атакуючий підписує токен сам. Приватний ключ йому недоступний.',
        },
        {
          q: 'У конфігурації OAuth `redirect_uri` валідується широким патерном (wildcard). Наслідок?',
          options: [
            'Код авторизації тече на домен атакуючого',
            'PKCE самостійно закриває цю проблему входу',
            'Сервер авторизації перестає відповідати',
            'Токен доступу стає суттєво довшим за звичайний',
          ],
          answer: 0,
          explain: 'Широкий `redirect_uri` дозволяє відвести код на чужий домен. PKCE захищає від перехоплення коду, але не замінює сувору перевірку `redirect_uri`.',
        },
        {
          q: 'Тіло реєстрації `{"email":"x@lab.tld","role":"admin"}` сервер приймає й робить користувача адміном. Клас і фікс?',
          options: [
            'IDOR; фікс — випадкові UUID-посилання',
            'alg confusion; фікс — allowlist alg',
            'Mass assignment; allowlist полів тіла',
            'Replay; фікс — короткий термін exp',
          ],
          answer: 2,
          explain: 'Сервер масово присвоює поля тіла обʼєкту, зокрема `role`. Фікс — приймати лише дозволені поля; решта варіантів стосуються інших класів.',
        },
        {
          q: 'Ви змінили `role` у payload JWT, і сервер прийняв токен без повторного підпису. Що це доводить і найкращий фікс?',
          options: [
            'Підпис на сервері не перевіряють',
            'Токен зашифровано на боці сервера',
            'Відсутній PKCE у цьому OAuth-флоу',
            'Для JWT це цілком нормальна робота',
          ],
          answer: 0,
          explain: 'Прийнятий змінений payload означає, що підпис не перевіряється; фікс — валідувати підпис і звіряти роль на сервері. PKCE і ротація тут ні до чого.',
        },
        {
          q: 'Відповідь API містить `password_hash` та `internal_notes`, хоча клієнт їх не показує. Клас і фікс?',
          options: [
            'BOLA; фікс — перевірка власника',
            'Mass assignment; allowlist вводу',
            'Проблема лімітів; throttling',
            'Надмірні дані; DTO у відповіді',
          ],
          answer: 3,
          explain: 'Сервер віддає більше полів, ніж потрібно клієнту. Фікс — явно описати поля відповіді (DTO). BOLA стосується доступу до обʼєкта, а не зайвих полів.',
        },
      ],
    },
    { type: 'h2', id: 'interview', text: 'Питання на співбесіді' },
    {
      type: 'quiz',
      items: [
        { q: '«Як ви перевіряєте JWT-безпеку?»', a: 'Декодувати header/payload; спробувати alg:none, слабкий секрет, зміну claim; перевірити exp і валідацію на сервері.' },
        { q: '«Як захистити API від BOLA?»', a: 'Перевірка власника на кожен обʼєкт у серверному authz-шарі + тести на негативні сценарії.' },
      ],
    },
    { type: 'h2', id: 'sources', text: 'Джерела' },
    {
      type: 'ul',
      items: [
        'PortSwigger Academy: JWT — [portswigger.net/web-security/jwt](https://portswigger.net/web-security/jwt).',
        'OWASP API Security Top 10 — [owasp.org/API-Security](https://owasp.org/www-project-api-security/).',
        'RFC 7519 (JWT), RFC 6749 (OAuth 2.0), RFC 7636 (PKCE) — [rfc-editor.org](https://www.rfc-editor.org/).',
        'robot_dreams, заняття 16 «Атаки на JWT; OAuth і неправильні налаштування API».',
      ],
    },
    { type: 'h2', id: 'artifact', text: 'Артефакт заняття' },
    {
      type: 'callout',
      tone: 'note',
      title: 'Що здати',
      text: 'Розібрані claim-и лабораторного JWT, результати перевірок валідації та список знахідок OAuth/API.',
    },
  ],
  practice: [
    { type: 'h2', id: 'goal', text: 'Мета практики' },
    {
      type: 'p',
      text: 'Пройти токенний контур: декодувати JWT, перевірити валідацію та типові помилки API.',
    },
    { type: 'h2', id: 'prep', text: 'Передумови' },
    {
      type: 'ul',
      items: ['Burp (Decoder + Repeater); лабораторія JWT/OAuth/API.', 'Два акаунти для BOLA-перевірок.'],
    },
    { type: 'h2', id: 'steps', text: 'Покроково' },
    { type: 'h3', text: '1. Декодування токена' },
    {
      type: 'code',
      lang: 'bash',
      code: `# Burp Decoder -> Base64: header.payload
# запишіть alg, sub, role, exp — що сервер реально перевіряє`,
    },
    { type: 'h3', text: '2. Модифікація claim-ів' },
    {
      type: 'p',
      text: 'Змініть role у payload без правки підпису: прийнято — валідація зламана; відхилено — шукайте слабкий секрет/alg за сценарієм.',
    },
    { type: 'h3', text: '3. API-перевірки' },
    {
      type: 'p',
      text: 'BOLA двома акаунтами, mass assignment на полях створення, надмірні дані у відповіді.',
    },
    { type: 'h2', id: 'verify', text: 'Як перевірити результат' },
    {
      type: 'ul',
      items: ['Кожен claim задокументовано.', 'Кожна атака має вердикт із запитом.', 'Рекомендації відповідають знахідкам.'],
    },
    { type: 'h2', id: 'checklist', text: 'Чекліст' },
    {
      type: 'checklist',
      items: ['JWT декодовано.', 'Підробку/маніпуляцію перевірено.', 'OAuth-перевірки прогнано.', 'BOLA і mass assignment перевірено.'],
    },
    { type: 'h2', id: 'deliver', text: 'Що здати' },
    {
      type: 'p',
      text: 'Таблицю перевірок токенів і API з вердиктами та рекомендаціями.',
    },
    { type: 'h2', id: 'success', text: 'Критерії успіху' },
    {
      type: 'ul',
      items: ['Пояснюєте, чому payload відкритий, а довіра — в підписі.', 'Розрізняєте помилки OAuth і конфігурації API.', 'Оцінюєте масове присвоєння як ескалацію.'],
    },
  ],
}
