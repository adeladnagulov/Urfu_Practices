# Фронтенд «Практическая подготовка»

React 19 + TypeScript + Vite, маршрутизация — React Router, шрифт Inter (локально через `@fontsource-variable/inter`), стили — CSS Modules.

## Запуск

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # проверка типов и сборка в dist/
npm run lint
```

## Структура

```
src/
  api/          типы по docs/API_CONTRACTS.md, заглушки (mock.ts) и функции запросов (student.ts)
  app/          каркас кабинета: шапка, боковое меню, верхняя панель
  components/   общие компоненты: логотип, иконки, бейдж статуса
  lib/          форматирование дат и баллов, хук загрузки данных
  pages/        страницы; student/OverviewPage — «Обзор» студента
```

## Данные

Бэкенд пока не подключён: функции в `src/api/student.ts` возвращают заглушки из `src/api/mock.ts` с небольшой задержкой. При подключении API достаточно заменить тело этих функций на `fetch` к `/api/v1/...` — типы результата уже совпадают с контрактом.
