export default {
  number: '11',
  slug: 'traversal-sqli-nosqli',
  title: 'Вразливості обходу директорій, SQL/NoSQL Injection',
  subtitle: 'Вийти за межі директору, утягнути дані через запит: ручна техніка та автоматизація sqlmap',
  eyebrow: 'Модуль 03 · Вебзастосунки',
  time: '15.02.2027 · 19:30',
  source: 'robot_dreams, заняття 11 · потік 2027',
  tags: ['path traversal', 'sqlmap', 'SQLi', 'NoSQLi'],
  result:
    'Пройшли traversal до лабораторних файлів, підтвердили SQLi вручну та sqlmap, виконали перевірку NoSQL-інʼєкції вручну.',
  theory: [
    {
      type: 'h2', id: 'why', text: 'Навіщо це заняття',
    },
    {
      type: 'p',
      text: 'Три класи одного кореня — введення без контексту: {{path-traversal|обхід директорій}} виходить за межі каталогу, {{sqli|SQLi}} переписує запит до БД, {{nosqli|NoSQLi}} підкидає оператори в JSON-запити.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Виконуєте traversal, доводите SQLi двома способами (Repeater і sqlmap) і пояснюєте ефективні захисти БД.',
    },
    {
      type: 'h2', id: 'traversal', text: 'Path traversal',
    },
    {
      type: 'p',
      text: 'Послідовність `../` у шляху підіймається каталогами, якщо сервер склеює шлях із введення без каноналізації. Фільтри на кшталт «замінити ../ один раз» обходять повторенням: `....//` після одного replace стає `../`. Захист — каноніка + перевірка межі директору, або allowlist файлів.',
    },
    {
      type: 'h2', id: 'sqli', text: 'SQL Injection та її техніки',
    },
    {
      type: 'ul',
      items: [
        '**In-band:** UNION-вибірка додає вивід атакуючого у відповідь.',
        '**Blind:** відповідь лише так/ні — boolean-based або time-based (затримка `SLEEP`): повільно, але реально.',
        '**Error-based:** повідомлення БД у відповіді видають структуру запиту.',
        '**{{sqlmap|sqlmap}}:** автоматизує детект техніки й дамп, але сила — у розумінні: підтвердити вручну, прогнати автоматику, пояснити у звіті.',
      ],
    },
    {
      type: 'h2', id: 'nosqli', text: 'NoSQL Injection',
    },
    {
      type: 'p',
      text: 'У JSON-запитах значенням стає обʼєкт-оператор: логін `{"user":"x","pass":{"$gt":""}}` ігнорує пароль. sqlmap тут безсилий — техніка ручна в Burp. Захист спільний: типізація входу, схеми валідації, параметризація.',
    },
    {
      type: 'callout', tone: 'note', title: 'Захист одним реченням',
      text: 'Параметризовані запити скрізь, де є БД, та мінімальні права акаунта застосунку: навіть успішна інʼєкція не має що читати.',
    },
    {
      type: 'h2', id: 'quiz', text: 'Перевірка розуміння',
    },
    {
      type: 'quiz',
      items: [
        {
          q: 'Чому `....//` обходить фільтр «видалити ../»?',
          a: 'Фільтр видаляє середній `../`, решта склеюється в `../` — класична вразливість наивного replace-фільтра.',
        },
        {
          q: 'Blind SQLi: як судять, якщо відповідь не змінюється текстом?',
          a: 'За boolean-різницею відповідей (логін/порожньо) або за часом (time-based затримка).',
        },
        {
          q: 'Чому sqlmap запускають після ручного підтвердження?',
          a: 'Ручна перевірка дає розуміння й доказ; автоматика пришвидшує дамп, але без розуміння знахідка не пояснюється у звіті.',
        },
        {
          q: 'Приклад NoSQLi на логіні?',
          a: '`{"$gt": ""}` замість пароля: оператор «більше порожнього» проходить для будь-якого пароля користувача.',
        },
      ],
    },
    {
      type: 'h2', id: 'sources', text: 'Джерела',
    },
    {
      type: 'ul',
      items: [
        'PortSwigger Academy: SQL injection — [portswigger.net/web-security/sql-injection](https://portswigger.net/web-security/sql-injection).',
        'sqlmap — [sqlmap.org](https://sqlmap.org/).',
        'OWASP SQL Injection Prevention Cheat Sheet — [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html).',
      ],
    },
    {
      type: 'h2', id: 'artifact', text: 'Артефакт заняття',
    },
    {
      type: 'callout', tone: 'note', title: 'Що здати',
      text: 'Traversal-доказ, SQLi-доказ (ручну + sqlmap-лог) і опис NoSQL-перевірки з рекомендаціями захисту БД.',
    },
  ],
  practice: [
    {
      type: 'h2', id: 'goal', text: 'Мета практики',
    },
    {
      type: 'p',
      text: 'Підійти до трьох лабораторних цілей заняття з єдиним робочим циклом: гіпотеза → Repeater → автоматика → звітний рядок.',
    },
    {
      type: 'h2', id: 'prep', text: 'Передумови',
    },
    {
      type: 'ul',
      items: [
        'Burp Suite; лабораторії traversal/SQLi/NoSQLi (PortSwigger Academy або контур курсу).',
        'sqlmap на Kali.',
      ],
    },
    {
      type: 'h2', id: 'steps', text: 'Покроково',
    },
    {
      type: 'h3', text: '1. Traversal до лабораторного файлу',
    },
    {
      type: 'code', lang: 'bash',
      code: `# параметр шляху лабораторії: підйом угору послідовностями ../
GET /lab/fetch?file=../../../../etc/passwd`,
    },
    {
      type: 'h3', text: '2. SQLi вручну, потім sqlmap',
    },
    {
      type: 'code', lang: 'bash',
      code: `# 1) ручна перевірка в Repeater: апостроф змінює логіку запиту.
# 2) автоматика по перехопленому запиту:
sqlmap -r request.txt --batch --level=3 --risk=2`,
    },
    {
      type: 'h3', text: '3. NoSQL-перевірка',
    },
    {
      type: 'p',
      text: 'У JSON-тілі лабораторного логіну підставте оператор замість значення пароля (за сценарієм лабораторії) і зафіксуйте відповідь: успішний вхід без пароля — знахідка.',
    },
    {
      type: 'h2', id: 'checklist', text: 'Чекліст',
    },
    {
      type: 'checklist',
      items: [
        'Traversal підтверджено читанням файлу.',
        'SQLi підтверджено вручну та прогнано sqlmap.',
        'NoSQL-перевірку виконано вручну.',
        'Захисти БД сформульовано (параметризація, права).',
      ],
    },
    {
      type: 'h2', id: 'deliver', text: 'Що здати',
    },
    {
      type: 'p',
      text: 'Три докази (файл, sqlmap-лог/дамп рядків лабораторії, NoSQL-відповідь) + рекомендації класу захисту.',
    },
    {
      type: 'h2', id: 'success', text: 'Критерії успіху',
    },
    {
      type: 'ul',
      items: [
        'Пояснюєте техніки SQLi та де кожна доречна.',
        'Обґрунтовуєте, чому sqlmap — другий крок, а не перший.',
      ],
    },
  ],
}
