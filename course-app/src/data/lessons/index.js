import lesson01 from './lesson-01.js'
import lesson02 from './lesson-02.js'
import lesson03 from './lesson-03.js'
import lesson04 from './lesson-04.js'
import lesson05 from './lesson-05.js'
import lesson06 from './lesson-06.js'
import lesson07 from './lesson-07.js'
import lesson08 from './lesson-08.js'
import lesson09 from './lesson-09.js'
import lesson10 from './lesson-10.js'
import lesson11 from './lesson-11.js'
import lesson12 from './lesson-12.js'
import lesson13 from './lesson-13.js'
import lesson14 from './lesson-14.js'
import lesson15 from './lesson-15.js'
import lesson16 from './lesson-16.js'
import lesson17 from './lesson-17.js'
import lesson18 from './lesson-18.js'
import lesson19 from './lesson-19.js'
import lesson20 from './lesson-20.js'
import lesson21 from './lesson-21.js'
import lesson22 from './lesson-22.js'
import lesson23 from './lesson-23.js'
import lesson24 from './lesson-24.js'
import lesson25 from './lesson-25.js'
import lesson26 from './lesson-26.js'
import lesson27 from './lesson-27.js'
import lesson28 from './lesson-28.js'
import lesson29 from './lesson-29.js'
import lesson30 from './lesson-30.js'
import lesson31 from './lesson-31.js'

const rawLessons = [
  lesson01, lesson02, lesson03, lesson04, lesson05, lesson06, lesson07, lesson08,
  lesson09, lesson10, lesson11, lesson12, lesson13, lesson14, lesson15, lesson16,
  lesson17, lesson18, lesson19, lesson20, lesson21, lesson22, lesson23, lesson24,
  lesson25, lesson26, lesson27, lesson28, lesson29, lesson30, lesson31,
]

function withSectionNumbers(blocks) {
  let number = 0
  return blocks.map((block) =>
    block.type === 'h2'
      ? { ...block, num: String(++number).padStart(2, '0') }
      : block,
  )
}

function normalizeLesson(lesson) {
  return {
    ...lesson,
    theory: withSectionNumbers(lesson.theory),
    practice: withSectionNumbers(lesson.practice),
  }
}

export const lessons = rawLessons.map(normalizeLesson)

export const roadmap = [
  { number: '01', title: 'Вступ до кібербезпеки та Penetration Testing', short: 'Вступ', note: 'CIA, ролі, життєвий цикл, інструменти курсу', available: true, slug: 'intro-cybersecurity', module: 'Модуль 01 · Основи та лабораторія', date: '11.01.2027' },
  { number: '02', title: 'Основи мереж', short: 'Мережі', note: 'OSI/TCP-IP, підмережі, Nmap, Wireshark, TCPdump', available: true, slug: 'network-basics', module: 'Модуль 01 · Основи та лабораторія', date: '14.01.2027' },
  { number: '03', title: 'Налаштування інфраструктури для пентесту', short: 'Лабораторія', note: 'Kali Linux, життєвий цикл, Bash/Python, хмари', available: true, slug: 'lab-infrastructure', module: 'Модуль 01 · Основи та лабораторія', date: '18.01.2027' },
  { number: '04', title: 'OSINT: розвідка з відкритих джерел', short: 'OSINT', note: 'Shodan, reNgine, theHarvester, поверхня атаки', available: true, slug: 'osint-recon', module: 'Модуль 02 · OSINT і фішинг', date: '21.01.2027' },
  { number: '05', title: 'Фішинг та соціальна інженерія', short: 'Фішинг', note: 'GoPhish: кампанія від сценарію до метрик', available: true, slug: 'phishing-social-engineering', module: 'Модуль 02 · OSINT і фішинг', date: '25.01.2027' },
  { number: '06', title: 'Вступ до експлуатації вебзастосунків', short: 'Веб-вступ', note: 'Архітектура вебу, Secure SDLC, SAST/DAST/IAST, CWE/CVE', available: true, slug: 'web-exploitation-intro', module: 'Модуль 03 · Вебзастосунки', date: '28.01.2027' },
  { number: '07', title: 'Налаштування Burp Suite і знайомство з Nuclei', short: 'Burp + Nuclei', note: 'Proxy, Repeater, Intruder; сканування шаблонами', available: true, slug: 'burp-suite-nuclei', module: 'Модуль 03 · Вебзастосунки', date: '01.02.2027' },
  { number: '08', title: 'Client-side vulnerabilities: XSS, CSRF', short: 'XSS / CSRF', note: 'Stored/reflected/DOM XSS, CSRF і захисти', available: true, slug: 'xss-csrf', module: 'Модуль 03 · Вебзастосунки', date: '04.02.2027' },
  { number: '09', title: 'SSRF, XXE attacks', short: 'SSRF / XXE', note: 'Серверні запити й зовнішні сутності XML', available: true, slug: 'ssrf-xxe', module: 'Модуль 03 · Вебзастосунки', date: '08.02.2027' },
  { number: '10', title: 'SSTI, вразливості включення файлів', short: 'SSTI / LFI', note: 'Шаблонні інʼєкції та включення файлів', available: true, slug: 'ssti-file-inclusion', module: 'Модуль 03 · Вебзастосунки', date: '11.02.2027' },
  { number: '11', title: 'Обхід директорій, SQL/NoSQL Injection', short: 'Traversal / SQLi', note: 'Path traversal, SQLi/sqlmap, NoSQLi вручну', available: true, slug: 'traversal-sqli-nosqli', module: 'Модуль 03 · Вебзастосунки', date: '15.02.2027' },
  { number: '12', title: 'RCE, ACE, Command Injection', short: 'RCE', note: 'Виконання коду і команд на сервері', available: true, slug: 'rce-command-injection', module: 'Модуль 03 · Вебзастосунки', date: '18.02.2027' },
  { number: '13', title: 'Вразливості при завантаженні файлів', short: 'File upload', note: 'Небезпечні завантаження та обходи перевірок', available: true, slug: 'file-upload', module: 'Модуль 03 · Вебзастосунки', date: '22.02.2027' },
  { number: '14', title: 'Експлуатація вразливостей десеріалізації', short: 'Десеріалізація', note: 'Небезпечні обʼєкти з ненадійних даних', available: true, slug: 'deserialization', module: 'Модуль 03 · Вебзастосунки', date: '25.02.2027' },
  { number: '15', title: 'Порушення контролю доступу та бізнес-логіка', short: 'Доступ / логіка', note: 'IDOR і атаки на правила застосунку', available: true, slug: 'access-control-business-logic', module: 'Модуль 03 · Вебзастосунки', date: '01.03.2027' },
  { number: '16', title: 'Атаки на JWT; OAuth і налаштування API', short: 'JWT / OAuth / API', note: 'Підробка токенів, BOLA, mass assignment', available: true, slug: 'jwt-oauth-api', module: 'Модуль 03 · Вебзастосунки', date: '04.03.2027' },
  { number: '17', title: 'Q&A-сесія з лектором', short: 'Q&A 1', note: 'Відповіді на запитання після вебмодуля', available: true, slug: 'qa-session-1', module: 'Q&A-сесія 1', date: '15.03.2027' },
  { number: '18', title: 'Мобільна безпека. Part 1', short: 'Мобільні I', note: 'Аналіз застосунків, MobSF, методи атак', available: true, slug: 'mobile-security-1', module: 'Модуль 04 · Мобільні застосунки', date: '18.03.2027' },
  { number: '19', title: 'Мобільна безпека. Part 2', short: 'Мобільні II', note: 'iOS, jailbreak, інструменти пентесту iOS', available: true, slug: 'mobile-security-2', module: 'Модуль 04 · Мобільні застосунки', date: '22.03.2027' },
  { number: '20', title: 'Хмарне тестування на проникнення', short: 'Хмари', note: 'AWS/Azure/GCP, IAM, S3, ScoutSuite/Pacu/CloudFox', available: true, slug: 'cloud-pentest', module: 'Модуль 05 · Хмари', date: '25.03.2027' },
  { number: '21', title: 'Тестування Wi-Fi мереж', short: 'Wi-Fi', note: 'aircrack-ng suite, перехоплення, деавтентифікація', available: true, slug: 'wifi-pentest', module: 'Модуль 06 · Wi-Fi та безпека LLM', date: '29.03.2027' },
  { number: '22', title: 'AI-безпека', short: 'AI / LLM', note: 'Тестування LLM на вразливості', available: true, slug: 'ai-llm-security', module: 'Модуль 06 · Wi-Fi та безпека LLM', date: '01.04.2027' },
  { number: '23', title: 'Експлуатація ОС: Linux', short: 'Linux privEsc', note: 'SUID, sudo, сервіси, групи — шляхи до root', available: true, slug: 'linux-privilege-escalation', module: 'Модуль 07 · Linux і Windows', date: '05.04.2027' },
  { number: '24', title: 'Експлуатація ОС: Windows', short: 'Windows privEsc', note: 'Права доступу, привілеї, сервіси → SYSTEM', available: true, slug: 'windows-privilege-escalation', module: 'Модуль 07 · Linux і Windows', date: '07.04.2027' },
  { number: '25', title: 'Експлуатація Windows та Linux на практиці', short: 'ОС-практика', note: 'Реалістичні сценарії privEsc в обох ОС', available: true, slug: 'os-exploitation-practice', module: 'Модуль 07 · Linux і Windows', date: '12.04.2027' },
  { number: '26', title: 'Docker Container Penetration Testing', short: 'Docker', note: 'Загрози контейнерів, експлуатація, закріплення', available: true, slug: 'docker-pentest', module: 'Модуль 08 · Docker і мережі', date: '15.04.2027' },
  { number: '27', title: 'Пентест мереж, тунелювання та обхід захистів', short: 'Мережі / тунелі', note: 'Сканування, експлуатація сервісів, lateral movement', available: true, slug: 'network-services-tunneling', module: 'Модуль 08 · Docker і мережі', date: '19.04.2027' },
  { number: '28', title: 'Q&A-сесія з лектором', short: 'Q&A 2', note: 'Відповіді на запитання перед фіналом', available: true, slug: 'qa-session-2', module: 'Q&A-сесія 2', date: '22.04.2027' },
  { number: '29', title: 'Написання звіту', short: 'Звіт', note: 'Executive Summary, Findings, Scope, Caveats, Appendix', available: true, slug: 'pentest-report', module: 'Модуль 09 · Фінал', date: '26.04.2027' },
  { number: '30', title: 'Розбір запитань на співбесіді', short: 'Співбесіда', note: 'Типові технічні питання пентестера', available: true, slug: 'interview-questions', module: 'Модуль 09 · Фінал', date: '29.04.2027' },
  { number: '31', title: 'Презентація проєктів', short: 'Презентація', note: 'Захист проєкту перед аудиторією як клієнту', available: true, slug: 'project-presentation', module: 'Модуль 09 · Фінал', date: '13.05.2027' },
]

export function getLesson(slug) {
  return lessons.find((lesson) => lesson.slug === slug)
}
