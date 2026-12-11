export default {
  number: '11',
  slug: 'traversal-sqli-nosqli',
  title: 'Вразливості обходу директорій, SQL/NoSQL Injection',
  subtitle: 'Вийти за межі каталогу й утягнути дані через запит: ручна техніка, sqlmap і NoSQL-оператори',
  eyebrow: 'Модуль 03 · Вебзастосунки',
  time: '15.02.2027 · 19:30',
  source: 'robot_dreams, заняття 11 · потік 2027',
  tags: ['path traversal', 'sqlmap', 'SQLi', 'NoSQLi'],
  result:
    'Traversal до лабораторних файлів, SQLi підтверджено вручну та sqlmap, NoSQL-інʼєкція перевірена ручною технікою.',
  theory: [
    { type: 'h2', id: 'why', text: 'Навіщо це заняття' },
    {
      type: 'p',
      text: 'Три класи одного кореня — введення без контексту: {{path-traversal|обхід директорій}} виходить за межі каталогу, {{sqli|SQLi}} переписує запит до БД, {{nosqli|NoSQLi}} підкидає оператори в JSON-запити.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Виконуєте traversal, доводите SQLi двома способами (Repeater і sqlmap) і пояснюєте захист БД.',
    },
    { type: 'h2', id: 'traversal', text: 'Path traversal: механіка й обходи' },
    {
      type: 'code',
      lang: 'bash',
      code: `# базовий підйом
GET /docs?file=../../../../etc/passwd

# обходи «видалення ../» (один replace)
....//....//etc/passwd
# URL-кодування
%2e%2e%2f%2e%2e%2fetc/passwd
# абсолютний шлях
GET /docs?file=/etc/passwd`,
    },
    {
      type: 'p',
      text: 'Єдина надійна перевірка на сервері — каноналізація (resolve) і перевірка, що результат усередині дозволеного каталогу. Плюс — allowlist імен файлів замість побудови шляху.',
    },
    { type: 'h2', id: 'sqli', text: 'SQL Injection: техніки' },
    {
      type: 'table',
      head: ['Техніка', 'Як виглядає', 'Швидкість', 'Коли застосовна'],
      rows: [
        ['Error-based', 'Помилка БД у відповіді', 'Швидко', 'Видно помилки'],
        ['UNION-based', 'Додає вивід у результат', 'Швидко', 'Відомий формат виводу'],
        ['Boolean blind', 'Питання так/ні', 'Повільно', 'Відповідь лише так/ні'],
        ['Time-based blind', 'Затримка `SLEEP`', 'Дуже повільно', 'Немає змін у відповіді'],
        ['Stacked', 'Додає другу команду', 'Залежить від СУБД', 'Дозволені пакети запитів'],
      ],
    },
    {
      type: 'code',
      lang: 'bash',
      code: `# ручна перевірка в Repeater (параметр логіну/пошуку)
'                       # синтаксична помилка = запит будується конкатенацією
' OR '1'='1' -- -       # класичний обхід логіну (лабораторія)

# автоматика по збереженому запиту
sqlmap -r request.txt --batch --level=3 --risk=2 --dbs`,
    },
    {
      type: 'callout',
      tone: 'note', title: 'Порядок: спершу руками, потім sqlmap',
      text: 'Ручна перевірка дає розуміння, доказ і контекст; sqlmap пришвидшує дамп. Запуск сканера «на все» без розуміння дає шум, душить ціль і нічого не пояснює у звіті.',
    },
    { type: 'h2', id: 'nosqli', text: 'NoSQLi: оператори замість значень' },
    {
      type: 'code',
      lang: 'json',
      code: `// лабораторний логін: сервер приймає JSON
{ "username": "admin", "password": { "$ne": null } }
// умова «пароль не null» істинна для будь-якого пароля

// варіант через regex
{ "username": { "$regex": "^adm" }, "password": { "$ne": null } }`,
    },
    {
      type: 'p',
      text: 'SQLi і NoSQLi мають різні синтаксиси, але один захист: типізація входу й схеми валідації. У межах курсу важливо, що sqlmap тут не працює — потрібна ручна техніка в Burp.',
    },
    {
      type: 'table',
      head: ['Клас', 'Що «тече» у запит', 'Автоматизація', 'Захист'],
      rows: [
        ['SQLi', 'SQL-фрагмент', 'sqlmap', 'Параметризовані запити + min права'],
        ['NoSQLi', 'Оператор/обʼєкт', 'Ручна (Burp)', 'Типізація + схеми валідації'],
        ['Traversal', 'Шлях', 'Ручна/ffuf', 'Каноналізація + allowlist'],
      ],
    },
    { type: 'h2', id: 'mistakes', text: 'Типові помилки' },
    {
      type: 'ul',
      items: [
        '**Запускати sqlmap по всьому сайту** — шум, навантаження, ризик заблокувати акаунт.',
        '**Писати «SQLi є» без техніки й доказу** — у звіті потрібен запит/відповідь.',
        '**Плутати traversal і LFI** — traversal читає файли через шлях; LFI підключає й може виконувати.',
        '**Вважати ORM панацеєю** — сирі запити й динамічний SQL лишаються.',
      ],
    },
    { type: 'h2', id: 'quiz', text: 'Перевірка розуміння' },
    {
      type: 'quiz',
      items: [
        { q: 'Чому `....//` обходить фільтр «видалити ../»?', a: 'Фільтр видаляє середній `../`, решта склеюється в `../` — наивний replace не працює.' },
        { q: 'Blind SQLi: як судять без зміни тексту?', a: 'За boolean-різницею відповідей або за часом (time-based затримка).' },
        { q: 'Чому sqlmap — другий крок?', a: 'Ручна перевірка дає доказ і розуміння; автоматика лише пришвидшує дамп, але не пояснює знахідку.' },
        { q: 'Приклад NoSQLi на логіні?', a: '`{"$ne": null}` або `{"$gt": ""}` замість пароля: оператор проходить для будь-якого значення.' },
        { q: 'Найнадійніший захист від SQLi?', a: 'Параметризовані запити (prepared statements) + мінімальні права акаунта БД.' },
        { q: 'Як довести path traversal у звіті?', a: 'Показати запит і вміст файлу поза дозволеним каталогом (лабораторного).' },
      ],
    },
    { type: 'h2', id: 'interview', text: 'Питання на співбесіді' },
    {
      type: 'quiz',
      items: [
        { q: '«Як ви тестуєте SQLi в API, де немає HTML?»', a: 'JSON-параметри, заголовки, сортування/фільтри; ручна перевірка в Repeater, далі sqlmap по request-файлу.' },
        { q: '«Чому ORM не захищає від SQLi повністю?»', a: 'Сирі SQL, динамічні ORDER BY/назви колонок і конкатенація в обхід ORM лишаються поверхнею.' },
      ],
    },
    { type: 'h2', id: 'sources', text: 'Джерела' },
    {
      type: 'ul',
      items: [
        'PortSwigger Academy: SQL injection — [portswigger.net/web-security/sql-injection](https://portswigger.net/web-security/sql-injection).',
        'sqlmap — [sqlmap.org](https://sqlmap.org/).',
        'OWASP SQL Injection Prevention Cheat Sheet — [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).',
        'robot_dreams, заняття 11 «Вразливості обходу директорій, SQL/NoSQL Injection».',
      ],
    },
    { type: 'h2', id: 'artifact', text: 'Артефакт заняття' },
    {
      type: 'callout',
      tone: 'note',
      title: 'Що здати',
      text: 'Traversal-доказ, SQLi-доказ (ручний + sqlmap-лог) і опис NoSQL-перевірки з рекомендаціями захисту БД.',
    },
  ],
  practice: [
    { type: 'h2', id: 'goal', text: 'Мета практики' },
    {
      type: 'p',
      text: 'Пройти три лабораторні цілі одним робочим циклом: гіпотеза → Repeater → автоматика → звітний рядок.',
    },
    { type: 'h2', id: 'prep', text: 'Передумови' },
    {
      type: 'ul',
      items: ['Burp; лабораторії traversal/SQLi/NoSQLi.', 'sqlmap на Kali.'],
    },
    { type: 'h2', id: 'steps', text: 'Покроково' },
    { type: 'h3', text: '1. Traversal' },
    {
      type: 'code',
      lang: 'bash',
      code: `GET /lab/fetch?file=../../../../etc/passwd`,
    },
    { type: 'h3', text: '2. SQLi: ручна перевірка і sqlmap' },
    {
      type: 'code',
      lang: 'bash',
      code: `# Repeater: апостроф змінює логіку -> кандидат
# збережіть запит у request.txt, далі:
sqlmap -r request.txt --batch --level=3 --risk=2`,
    },
    { type: 'h3', text: '3. NoSQL' },
    {
      type: 'p',
      text: 'У JSON-тілі логіну підставте оператор замість пароля й зафіксуйте відповідь: вхід без пароля — знахідка.',
    },
    { type: 'h2', id: 'verify', text: 'Як перевірити результат' },
    {
      type: 'ul',
      items: [
        'Traversal віддав файл, а не помилку.',
        'SQLi підтверджено ручним запитом, sqlmap-логом — техніка названа.',
        'NoSQL-відповідь показує обхід пароля.',
      ],
    },
    { type: 'h2', id: 'checklist', text: 'Чекліст' },
    {
      type: 'checklist',
      items: [
        'Traversal підтверджено.',
        'SQLi підтверджено вручну й автоматикою.',
        'NoSQL перевірено вручну.',
        'Захисти сформульовано (параметризація, права, схеми).',
      ],
    },
    { type: 'h2', id: 'deliver', text: 'Що здати' },
    {
      type: 'p',
      text: 'Три докази + рекомендації класів захисту.',
    },
    { type: 'h2', id: 'success', text: 'Критерії успіху' },
    {
      type: 'ul',
      items: [
        'Обираєте техніку SQLi за ознаками відповіді.',
        'Обґрунтовуєте порядок «руками → автоматика».',
        'Відрізняєте traversal від LFI.',
      ],
    },
  ],
}
