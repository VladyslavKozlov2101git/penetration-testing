export default {
  number: '07',
  slug: 'burp-suite-nuclei',
  title: 'Налаштування Burp Suite і знайомство з Nuclei',
  subtitle: 'Proxy, Scanner, Intruder, Repeater, Sequencer — і швидке сканування шаблонами',
  eyebrow: 'Модуль 03 · Вебзастосунки',
  time: '01.02.2027 · 19:30',
  source: 'robot_dreams, заняття 07 · потік 2027',
  tags: ['Burp Suite', 'Nuclei', 'Proxy', 'Repeater', 'Intruder'],
  result:
    'Burp Suite налаштовано (проксі + сертифікат), робочий цикл Proxy→Repeater освоєно, Nuclei-скан лабораторії проаналізовано вручну.',
  theory: [
    {
      type: 'h2', id: 'why', text: 'Навіщо це заняття',
    },
    {
      type: 'p',
      text: 'Майже кожна веб-атака модуля 03 виконується через {{burp-suite|Burp Suite}}: він стоїть між браузером і ціллю та дає контроль над кожним запитом. Nuclei додає швидку автоматику відомих проблем — але знахідки Nuclei валідуються тут же, у Burp.',
    },
    {
      type: 'callout', tone: 'goal', title: 'Результат заняття',
      text: 'Проксі налаштовано, історія трафіку читається, будь-який запит відправляється в Repeater, Nuclei-скан прогнано й розібрано.',
    },
    {
      type: 'h2', id: 'modules', text: 'Модулі Burp Suite',
    },
    {
      type: 'ul',
      items: [
        '**Proxy (Intercept/HTTP history):** перехоплення запитів на льоту та журнал усього трафіку — робоча поверхня.',
        '**Repeater:** ручне повторення й модифікація одного запиту — ядро ручного тестування (XSS, SQLi, IDOR…).',
        '**Intruder:** параметризований перебір значень — fuzzing, підміна ID обʼєктів, перебори в межах скоупу.',
        '**Scanner (Pro):** активне сканування вразливостей; **Sequencer:** аналіз випадковості токенів сесій.',
        '**Scope і Target:** робота лише в межах цілей лабораторії — фільтри історії за скоупом рятують від шуму.',
      ],
    },
    {
      type: 'h2', id: 'nuclei', text: 'Nuclei: шаблони замість експлойтів',
    },
    {
      type: 'p',
      text: '{{nuclei|Nuclei}} проганяє тисячі YAML-шаблонів: «надішли такий запит, спрацювання = статус/тіло/заголовок збіглися з патерном». Сила — швидкість і свіжість (нові CVE закриваються шаблонами за дні), слабкість — бачить лише покрите шаблонами й дає хибнопозитивні спрацювання.',
    },
    {
      type: 'callout', tone: 'warn', title: 'Сканер — не доказ',
      text: 'Знахідка Nuclei без ручної валідиції в Burp — гіпотеза. Учні, що копіюють виведення сканера у звіт, отримують фідбек лектора саме за це.',
    },
    {
      type: 'h2', id: 'quiz', text: 'Перевірка розуміння',
    },
    {
      type: 'quiz',
      items: [
        {
          q: 'Для чого в Repeater відправляють запит з історії Proxy?',
          a: 'Щоб вручну змінювати параметри/заголовки/токени й спостерігати відповідь — базова техніка ручного тестування.',
        },
        {
          q: 'Чим Intruder відрізняється від Repeater?',
          a: 'Intruder автоматизує перебір одного параметра багатьма значеннями; Repeater — разова ручна модифікація.',
        },
        {
          q: 'Що описує шаблон Nuclei?',
          a: 'Запит(-и) і умови спрацювання (matchers/extractors): статус, тіло, заголовки, regex. Плюс info з severity.',
        },
        {
          q: 'Чому проксі Burp не працює без довіри до CA Burp?',
          a: 'Браузер не довірятиме самопідписаному сертифікату Burp для HTTPS, доки CA не встановлено в довірені.',
        },
      ],
    },
    {
      type: 'h2', id: 'sources', text: 'Джерела',
    },
    {
      type: 'ul',
      items: [
        'PortSwigger Academy: Burp Suite — [portswigger.net/web-security](https://portswigger.net/web-security).',
        'Nuclei documentation — [docs.projectdiscovery.io](https://docs.projectdiscovery.io/tools/nuclei/overview).',
        'robot_dreams, заняття 07 «Налаштування Burp-Suite і знайомство з Nuclei».',
      ],
    },
    {
      type: 'h2', id: 'artifact', text: 'Артефакт заняття',
    },
    {
      type: 'callout', tone: 'note', title: 'Що здати',
      text: 'Настроєний Burp (скрін налаштувань проксі), перший збережений запит у Repeater і Nuclei-звіт із ручним розбором знахідок.',
    },
  ],
  practice: [
    {
      type: 'h2', id: 'goal', text: 'Мета практики',
    },
    {
      type: 'p',
      text: 'Налаштувати проксі-ланцюг браузер↔Burp↔лабораторна ціль, освоїти цикл Proxy→Repeater і прогнати Nuclei з валідацією.',
    },
    {
      type: 'h2', id: 'prep', text: 'Передумови',
    },
    {
      type: 'ul',
      items: [
        'Burp Suite Community (Kali), браузер із можливістю налаштувати проксі.',
        'Лабораторний вебзастосунок із заняття 06.',
      ],
    },
    {
      type: 'h2', id: 'steps', text: 'Покроково',
    },
    {
      type: 'h3', text: '1. Підніміть проксі та сертифікат',
    },
    {
      type: 'p',
      text: 'Увімкніть Intercept (Proxy → Intercept, кнопка Intercept is on), у браузері вкажіть проксі Burp і встановіть CA-сертифікат Burp у довірені — інакше HTTPS ціль не відкриється.',
    },
    {
      type: 'h3', text: '2. Зніміть історію й відправте запит у Repeater',
    },
    {
      type: 'code', lang: 'bash',
      code: `# Nuclei: широкий прогін по лабораторній цілі, виведення в консоль і файл
nuclei -u http://<lab-target> -o lesson07-nuclei.txt

# відсікання шуму за серйозністю:
nuclei -u http://<lab-target> -severity critical,high,medium`,
    },
    {
      type: 'h3', text: '3. Валідуйте 2–3 знахідки вручну',
    },
    {
      type: 'p',
      text: 'Кожну Nuclei-знахідку повторіть у Repeater: підтверджена, хибнопозитивна чи потребує контексту. Висновки — одним рядком на знахідку.',
    },
    {
      type: 'h2', id: 'checklist', text: 'Чекліст',
    },
    {
      type: 'checklist',
      items: [
        'Проксі браузера → Burp працює, HTTPS довіряється.',
        'Intercept і HTTP history читаються.',
        'Запит відправлено в Repeater вручну.',
        'Nuclei прогнано; знахідки провалидовано вручну.',
      ],
    },
    {
      type: 'h2', id: 'deliver', text: 'Що здати',
    },
    {
      type: 'p',
      text: 'Файл Nuclei-виведення + таблиця валідиції (знахідка → вердикт → доказ у Burp).',
    },
    {
      type: 'h2', id: 'success', text: 'Критерії успіху',
    },
    {
      type: 'ul',
      items: [
        'Вільний цикл Proxy → Repeater → Intruder без підказок.',
        'Пояснюєте, що таке шаблон Nuclei і чому сканер не є доказом.',
      ],
    },
  ],
}
