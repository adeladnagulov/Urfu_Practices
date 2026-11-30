# Фронтенд «Практическая подготовка»

React 19 + TypeScript + Vite, маршрутизация — React Router, шрифт Inter (локально через `@fontsource-variable/inter`), стили — CSS Modules.

## Запуск

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # проверка типов и сборка в dist/
npm run lint
npm test         # юнит-тесты (node --test, файлы *.test.ts)
```

## Запуск через Docker

Нужен только Docker Desktop — Node.js и `npm install` не нужны, сборка идёт внутри контейнера.

```bash
cd docker
docker compose up -d --build frontend   # http://localhost:8080
docker compose stop frontend
```

## Структура

```
src/
  api/          типы по docs/API_CONTRACTS.md, заглушки (mock.ts) и функции запросов (student.ts)
  app/          каркас кабинета: шапка, боковое меню, верхняя панель
  components/   общие компоненты: шапка страницы, список заданий, бейдж статуса, логотип, иконки
  lib/          форматирование, CSV, проверка сдачи, хук загрузки данных
  pages/student/  кабинет студента: Overview, Tasks (+ TaskModal — карточка задания), Grades,
                Portfolio, Messages, Profile
  index.css     цвета, базовые стили и общие классы: .btn, .panel, .field
```

## Данные

Бэкенд пока не подключён: функции в `src/api/student.ts` возвращают заглушки из `src/api/mock.ts` с небольшой задержкой. При подключении API достаточно заменить тело этих функций на `fetch` к `/api/v1/...` — типы результата уже совпадают с контрактом.
