import { Link } from 'react-router'

/** Неизвестный адрес внутри кабинета. */
export function NotFoundPage() {
  return (
    <section>
      <h1 style={{ fontSize: 28, fontWeight: 500 }}>Страница не найдена</h1>
      <p style={{ marginTop: 12, color: 'var(--muted)' }}>
        Такой страницы нет. <Link to="/" style={{ color: 'var(--blue)', fontWeight: 600 }}>Вернуться на обзор</Link>
      </p>
    </section>
  )
}
