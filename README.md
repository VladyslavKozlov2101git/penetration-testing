# Penetration Testing: від розвідки до звіту

Матеріали курсу **Penetration Testing** (robot_dreams): розбір програми курсу, стека інструментів пентестера та практичних занять — від основ мереж і OSINT до веб/API, мобільних застосунків, хмар, Docker і фінального звіту.

## Структура репозиторію

```
penetration-testing/
├── README.md              # цей файл
├── technologies.md        # перелік технологій і програма курсу
├── applied-lessons.md     # прикладні (практичні) заняття курсу
└── technologies/          # детальний розбір кожної технології
    ├── README.md          # індекс усіх розборів
    ├── 01-kali-linux.md
    ├── 02-lab-infrastructure.md
    ├── ...
    └── 19-ai-llm-security.md
```

## Що всередині

- **[technologies.md](technologies.md)** — повний стек технологій курсу та програма по модулях (29 занять + 2 Q&A-сесії).
- **[applied-lessons.md](applied-lessons.md)** — що саме робиться руками на кожному занятті та який артефакт здається.
- **[technologies/](technologies/README.md)** — окремий файл на кожну технологію з однаковою структурою: *Що це → Ключові поняття → Роль у курсі → Сильні сторони → Обмеження → Практичні нотатки*.

## Про курс (коротко)

- **Джерело:** [robot_dreams — Penetration Testing](https://robotdreams.cc/uk/course/3033-f-penetration-testing)
- **Лектор:** Максим Либа — Senior Security Testing Engineer у компанії зі списку S&P 500, 7+ років у кібербезпеці, сертифікація eWPTXv2.
- **Формат:** 9 модулів, 29 занять + 2 Q&A-сесії з лектором; кожна тема — 4 кроки: демо від лектора → лабораторна робота → звіт за шаблоном → перевірка лектором.
- **Потрібно на вході:** читати код (Python, Java чи Bash), розуміти TCP/IP, DNS і HTTP, працювати в терміналі.

## Огляд технологій

| Група | Технології |
| --- | --- |
| Середовище та лабораторія | Kali Linux, лабораторна інфраструктура (VM, Docker, хмара; Hack The Box, PortSwigger Academy, Root-Me) |
| Мережі та розвідка | Nmap, Wireshark, OSINT-стек (Shodan, reNgine, theHarvester), GoPhish |
| Веб та API | Burp Suite, Nuclei, sqlmap, Metasploit, Hashcat, JWT/OAuth/API |
| Мобільні та хмара | MobSF, Frida, ScoutSuite, Pacu, CloudFox |
| Інфраструктура та нові напрями | Docker (контейнери), тунелювання, тестування Wi-Fi, AI/LLM-безпека |

## З чого почати

1. Відкрий [technologies/README.md](technologies/README.md) — це індекс усіх розборів.
2. Обери категорію й переходь до потрібного файлу.
