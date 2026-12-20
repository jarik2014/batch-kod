# Батч-код — перевірка батч-кодів косметики та парфумів

Статичний сайт (GitHub Pages): https://jarik2014.github.io/batch-kod/

- `index.html` — пошук бренду + код → дата виробництва, вік, термін придатності.
- `dovidnyk.html` — що таке батч-код, де шукати, як читати (приклади).
- `about.html` — про проєкт, джерела, приватність.
- `assets/engine.js` — аліаси брендів, форматування дат/статусів (UMD, тестується в Node).
- `assets/app.js` — UI: пошук бренду через API, декодування, кеш у localStorage.

Дані декодування: https://cosmescan.com (публічне API, CORS).
Тести: `node tests/engine.test.cjs`.
