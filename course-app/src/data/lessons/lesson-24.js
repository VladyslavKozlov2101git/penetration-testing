export default {
  number: '24',
  slug: 'windows-privilege-escalation',
  title: 'Експлуатація ОС: Windows',
  subtitle: 'Права доступу, привілеї токена й вразливі служби — шлях до SYSTEM',
  eyebrow: 'Модуль 07 · Linux і Windows',
  time: '07.04.2027 · 19:30',
  source: 'robot_dreams, заняття 24 · потік 2027',
  tags: ['Windows', 'privEsc', 'SYSTEM', 'services', 'ACL'],
  result:
    'Інвентар Windows-поверхні та доведений privEsc до SYSTEM із рекомендаціями захисту.',
  theory: [
    { type: 'h2', id: 'why', text: 'Навіщо це заняття' },
    {
      type: 'p',
      text: 'Windows-закріплення (підйом до {{windows|SYSTEM}}) — дзеркало Linux-заняття: та сама методика інвентаря, інші механізми дозволів і служб.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Знаходите вектори Windows-privEsc у лабораторії та реалізуєте щонайменше один.',
    },
    { type: 'h2', id: 'vectors', text: 'Карта векторів Windows' },
    {
      type: 'table',
      head: ['Вектор', 'Що шукаємо', 'Команда інвентаря', 'Фікс'],
      rows: [
        ['Служби', 'Шлях/бінар служби доступний на запис', '`sc qc <svc>`, `icacls <path>`', 'Права лише адміністраторам'],
        ['Слабкі ACL файлів', 'Автозапуск/конфіг writable', '`icacls <path>`', 'Виправити ACL'],
        ['Привілеї токена', 'SeImpersonate/SeAssignPrimaryToken', '`whoami /priv`', 'Мінімізувати привілеї сервісу'],
        ['Збережені креденшели', 'Пароли в скриптах/конфігах', 'grep по конфігах', 'Ротація, vault'],
        ['Незахищені сесії', 'Відкриті адмін-сесії', 'Перелік процесів/сесій', 'Обмежити RDP/сесії'],
      ],
    },
    {
      type: 'code',
      lang: 'bash',
      code: `whoami
whoami /priv
whoami /groups
sc.exe qc <lab-service>
icacls "<service-path>"`,
    },
    {
      type: 'callout',
      tone: 'idea', title: 'На пальцях',
      text: 'Windows-privEsc — пошук дверей, відкритих усім усередині будинку: служба, яку може міняти будь-хто, або файл, який може писати будь-хто. Одна тиха дія перетворює їх на SYSTEM.',
    },
    { type: 'h2', id: 'method', text: 'Методика' },
    {
      type: 'p',
      text: 'Інвентар: хто ми (`whoami`, групи, привілеї), які служби та їхні права, де слабкі ACL. Захист називає точний ACL/сервіс: мінімум прав, підписані бінарі, моніторинг змін конфігурації.',
    },
    {
      type: 'table',
      head: ['Гіпотеза', 'Перевірка', 'Ознака успіху', 'Доказ'],
      rows: [
        ['Запис у бінар служби', 'Підміна/перезапуск', 'Контекст SYSTEM', '`whoami` від SYSTEM'],
        ['SeImpersonate', 'Модуль/техніка імперсонації', 'SYSTEM', 'Скрін токена'],
        ['Writable автозапуск', 'Підміна скрипта', 'Виконання від адміна', 'Лог/файл'],
      ],
    },
    { type: 'h2', id: 'defence', text: 'Захист' },
    {
      type: 'ul',
      items: [
        '**ACL служб і файлів:** лише адміністратори мають запис; періодичний аудит.',
        '**Мінімум привілеїв токена:** сервіси без зайвих SeImpersonate, якщо не потрібні.',
        '**Підписані бінарі** й AppLocker/WDAC для автозапуску.',
        '**Моніторинг** змін конфігурації служб і створення нових сервісів.',
      ],
    },
    { type: 'h2', id: 'example', text: 'Розібраний приклад: служба зі слабким ACL' },
    {
      type: 'p',
      text: 'Найчастіший Windows-вектор у лабораторіях курсу — служба, бінар або тека якої доступна на запис звичайному користувачу. Ланцюг виглядає так:',
    },
    {
      type: 'code',
      lang: 'bash',
      code: `# 1) знайти службу та її бінар
sc.exe qc LabSvc
#  SERVICE_START_NAME : LocalSystem
#  BINARY_PATH_NAME  : C:\\Lab\\svc.exe

# 2) перевірити права на файл/теку
icacls "C:\\Lab\\svc.exe"
#  BUILTIN\\Users:(F)  <- повний доступ = вектор

# 3) підмінити бінар (у ЛАБОРАТОРІЇ) і перезапустити службу
#    результат: процес запускається від SYSTEM

# 4) доказ для звіту
whoami   # nt authority\\system`,
    },
    {
      type: 'callout',
      tone: 'note',
      title: 'Чому це саме конфігурація',
      text: 'Ніякого 0-day: сервіс сам запускає ваш файл від SYSTEM, бо ACL це дозволяє. Фікс — прибрати право запису для Users і перевірити інші служби тим самим запитом `icacls`.',
    },
    {
      type: 'table',
      head: ['Що бачить захисник', 'Що бачить пентестер', 'Рекомендація'],
      rows: [
        ['Зміна бінаря служби в логах', 'Вектор відтворюється', 'Аудит ACL служб'],
        ['Перезапуск служби', 'Контекст SYSTEM', 'Моніторинг змін конфігурації'],
        ['Новий процес від SYSTEM', 'Доказ впливу', 'Обмежити права теки'],
      ],
    },
    { type: 'h2', id: 'quiz', text: 'Перевірка розуміння' },
    {
      type: 'quiz',
      items: [
        { q: 'Що таке SYSTEM?', a: 'Найвищий локальний обліковий контекст служб — аналог root.' },
        { q: 'Чому слабкі ACL на бінарі служби небезпечні?', a: 'Звичайний користувач підмінює бінар — служба перезапускається від SYSTEM з кодом атакуючого.' },
        { q: 'Перший крок методики?', a: 'Інвентар: whoami/групи/привілеї токена, служби й їхні права.' },
        { q: 'Що таке SeImpersonate і чому це вектор?', a: 'Право токена дозволяє діяти від імені іншого контексту — типовий шлях до SYSTEM.' },
        { q: 'Як оформити вектор?', a: 'Механізмом (ACL/привілей) + доказом (whoami/SYSTEM) + фіксом.' },
        { q: 'Чим Windows-методика відрізняється від Linux?', a: 'Ті самі кроки інвентаря, але механізми — служби, ACL, токенні привілеї.' },
      ],
    },
    { type: 'h2', id: 'interview', text: 'Питання на співбесіді' },
    {
      type: 'quiz',
      items: [
        { q: '«Як ви шукаєте privEsc у Windows?»', a: 'whoami /priv → служби й ACL → writable автозапуск → токенні привілеї → доказ SYSTEM.' },
        { q: '«Що перевірите першим?»', a: 'Привілеї токена й права на бінарі служб — найчастіші й найшвидші шляхи.' },
      ],
    },
    { type: 'h2', id: 'sources', text: 'Джерела' },
    {
      type: 'ul',
      items: [
        'HackTricks: Windows Privilege Escalation — [book.hacktricks.wiki](https://book.hacktricks.wiki/en/windows-hardening/windows-local-privilege-escalation/index.html).',
        'Microsoft Learn: Service security — [learn.microsoft.com](https://learn.microsoft.com/).',
        'PayloadsAllTheThings: Windows PrivEsc — [github.com/swisskyrepo/PayloadsAllTheThings](https://github.com/swisskyrepo/PayloadsAllTheThings).',
        'robot_dreams, заняття 24 «Експлуатація ОС: Windows».',
      ],
    },
    { type: 'h2', id: 'artifact', text: 'Артефакт заняття' },
    {
      type: 'callout',
      tone: 'note',
      title: 'Що здати',
      text: 'Інвентар Windows-поверхні та доведений privEsc із рекомендаціями захисту.',
    },
  ],
  practice: [
    { type: 'h2', id: 'goal', text: 'Мета практики' },
    {
      type: 'p',
      text: 'Піднятися в лабораторній Windows-машині до SYSTEM одним із векторів заняття.',
    },
    { type: 'h2', id: 'prep', text: 'Передумови' },
    {
      type: 'ul',
      items: ['Лабораторна Windows VM із низькопривілейованим користувачем; снапшот.'],
    },
    { type: 'h2', id: 'steps', text: 'Покроково' },
    { type: 'h3', text: '1. Інвентар' },
    {
      type: 'code',
      lang: 'bash',
      code: `whoami
whoami /priv
whoami /groups
sc.exe qc <lab-service>
icacls "<lab-service-path>"`,
    },
    { type: 'h3', text: '2. Реалізація' },
    {
      type: 'p',
      text: 'За сценарієм реалізуйте обраний вектор; фінальна перевірка — контекст SYSTEM.',
    },
    { type: 'h3', text: '3. Захист' },
    {
      type: 'p',
      text: 'Запишіть точний ACL/конфігурацію для фікса.',
    },
    { type: 'h2', id: 'verify', text: 'Як перевірити' },
    {
      type: 'ul',
      items: ['`whoami` показує SYSTEM.', 'Вектор відтворюється після відкату.', 'Фікс закриває саме цю конфігурацію.'],
    },
    { type: 'h2', id: 'checklist', text: 'Чекліст' },
    {
      type: 'checklist',
      items: ['Інвентар збережено.', 'PrivEsc до SYSTEM реалізовано.', 'Захист сформульовано.'],
    },
    { type: 'h2', id: 'deliver', text: 'Що здати' },
    {
      type: 'p',
      text: 'Інвентар + кроки підвищення + рекомендація.',
    },
    { type: 'h2', id: 'success', text: 'Критерії успіху' },
    {
      type: 'ul',
      items: ['Пояснюєте три вектори різної механіки.', 'Читаєте права служби/файлу як доказ.', 'Пишете фікс ACL/конфігом.'],
    },
  ],
}
