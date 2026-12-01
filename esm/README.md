# Лекція 13: декомпозиція програми «Інтернет-магазин» на ES-модулі

Самостійне завдання: виконати декомпозицію (`.cjs`, `require`, `module.exports`), але на ES-модулях (`.mjs`, `import`, `export`).

Виконав: Юрченко Богдан, ІМ-64.

## Запуск

Потрібен Node.js 18+ (перевірено на 22). Кожен крок запускається окремо:

```
node project/step0_monolith/main.mjs
node project/step1_domain/main.mjs
node project/step2_config/main.mjs
node project/step3_final/main.mjs
```

Після кожного кроку вивід має бути однаковий:

```
Сума USD: 1620
Сума UAH: 68850
```

Ми змінюємо структуру програми, а не її поведінку.

## Кроки

| Крок | Що зроблено | Навіщо |
|---|---|---|
| 0. Моноліт | `require("node:http")` замінено на `import { createServer } from "node:http"`, файл перейменовано на `main.mjs` | Розширення `.mjs` однозначно каже Node.js, що це ES-модуль; `package.json` не потрібен |
| 1. `domain.mjs` | `calculateSubtotal`, `calculateTotal`, `validateExpenses` отримали `export`; `MAX_PURCHASE_AMOUNT` залишилася без `export`; у `main.mjs` додано `import * as domain from "./domain.mjs"` | Правила магазину не знають про HTTP і курс валют. Константа стала внутрішньою деталлю модуля. Імпорт простору імен зберігає виклики `domain.calculateTotal(...)` як у лекції |
| 2. `config.mjs` | `export default Object.freeze({ baseCurrency, currency })`; `import config from "./config.mjs"` | Налаштування запуску відокремлені від формул. Щоб показати ціну в євро, міняється лише конфіг |
| 3. `exchange.mjs` | `export default function createExchange({ baseUrl })`; `import createExchange from "./exchange.mjs"` | Мережева робота окремо. Фабрика явно отримує `baseUrl`, тому можна створити два екземпляри для двох серверів. Заміна сервісу курсів не зачіпає `domain.mjs` |

## Відмінності від CommonJS-версії з лекції

| CommonJS | ES-модулі |
|---|---|
| `const domain = require("./domain.cjs")` | `import * as domain from "./domain.mjs"` |
| `module.exports = { calculateTotal, ... }` у кінці файлу | `export function calculateTotal(...)` прямо в оголошенні |
| `module.exports = Object.freeze({...})` | `export default Object.freeze({...})` |
| `module.exports = createExchange` | `export default function createExchange(...)` |
| `require` сам підставляє лише `.js`/`.json` (`.cjs` треба писати) | Розширення у відносному `import` обов'язкове завжди |
| Нестрогий режим за замовчуванням | Strict mode завжди: запис у заморожений `config` кидає `TypeError`, а не мовчки ігнорується |
| Помилка в назві експорту з'ясується лише під час виклику (`undefined`) | Неіснуючий іменований імпорт дає `SyntaxError` ще до запуску коду |

## Що не виносилось

`createServer`, `startServer` і `stopServer` залишились у `main.mjs`: локальний сервер потрібен лише для демонстрації (завжди повертає курс 42.5). З реальним зовнішнім сервісом ці три функції просто зникли б, а `order` приходив би з кошика користувача.
