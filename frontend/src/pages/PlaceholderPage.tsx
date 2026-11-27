import { Link } from 'react-router'

/** Временная страница для разделов, которые ещё не сверстаны. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <section>
      <h1 style={{ fontSize: 28, fontWeight: 500 }}>{title}</h1>
      <p style={{ marginTop: 12, color: 'var(--muted)' }}>
        Раздел в разработке. <Link to="/" style={{ color: 'var(--blue)', fontWeight: 600 }}>Вернуться на обзор</Link>
      </p>
    </section>
  )
}
