// Фактичні дані курсу — джерело: сторінки robot_dreams 3033 (новий лендинг, 9 модулів)
// і 1891 (детальна програма потоку з датами). Ціна — поле coursePrice у конфігурації
// сторінки курсу (публічно на лендингу не відображається, лише лід-форма).

export const course = {
  title: 'Penetration Testing',
  provider: 'robot_dreams',
  lecturer: 'Максим Либа',
  lecturerRole: 'Senior Security Testing Engineer, компанія зі списку S&P 500 · 7+ років · eWPTXv2',
  // ціна з coursePrice у variables сторінки курсу (UAH); знижкових цін у відкритому доступі немає
  priceUah: 44000,
  currency: 'UAH',
  sessions: 31,
  contentLessons: 29,
  qaSessions: 2,
  modules: 9,
  startDate: '11.01.2027',
  endDate: '13.05.2027',
  time: '19:30',
  entry:
    'Потрібно на вході: читати код (Python, Java чи Bash), розуміти TCP/IP, DNS і HTTP, працювати в терміналі.',
  sourceNew: 'https://robotdreams.cc/uk/course/3033-f-penetration-testing',
  sourceDetailed: 'https://robotdreams.cc/uk/course/1891-penetration-testing',
}

export const pricePerSession = Math.round(course.priceUah / course.sessions)
export const pricePerContentLesson = Math.round(course.priceUah / course.contentLessons)

export const stackGroups = [
  {
    id: 'env',
    label: 'Середовище та лабораторія',
    note: 'Kali Linux, VM, Docker, хмара',
    tools: ['Kali Linux', 'VM / Docker / хмара', 'Hack The Box', 'PortSwigger Academy', 'Root-Me'],
  },
  {
    id: 'network',
    label: 'Мережі та розвідка',
    note: 'Сканування, трафік, OSINT, фішинг',
    tools: ['Nmap', 'Wireshark', 'TCPdump', 'Shodan', 'reNgine', 'theHarvester', 'GoPhish'],
  },
  {
    id: 'web',
    label: 'Веб і API',
    note: 'Експлуатація вебвразливостей',
    tools: ['Burp Suite', 'Nuclei', 'sqlmap', 'Metasploit', 'Hashcat', 'JWT / OAuth'],
  },
  {
    id: 'mobile-cloud',
    label: 'Мобільні та хмари',
    note: 'Android/iOS, AWS/Azure/GCP',
    tools: ['MobSF', 'Frida', 'ScoutSuite', 'Pacu', 'CloudFox'],
  },
  {
    id: 'infra',
    label: 'Інфраструктура та нові напрями',
    note: 'Контейнери, Wi-Fi, LLM',
    tools: ['Docker', 'aircrack-ng suite', 'OWASP (ASVS / WSTG / Top 10 / MASVS / API Security)'],
  },
]

export const formatSteps = [
  {
    num: '01',
    title: 'Інструктаж із демо',
    text: 'Лектор показує атаку наживо на занятті.',
  },
  {
    num: '02',
    title: 'Лаба',
    text: 'VM, Docker, хмара, Hack The Box, PortSwigger, Root-Me.',
  },
  {
    num: '03',
    title: 'Звіт за шаблоном',
    text: 'Описуєте знахідки, ризики й рекомендації.',
  },
  {
    num: '04',
    title: 'Перевірка лектором',
    text: 'Фідбек на домашні завдання.',
  },
]
