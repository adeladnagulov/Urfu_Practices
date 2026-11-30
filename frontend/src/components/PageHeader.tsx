import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './PageHeader.module.css'

interface Props {
  id: string
  eyebrow: string
  title: ReactNode
  subtitle: ReactNode
  /** Главная кнопка справа (розовая) */
  action?: { to: string; label: string }
}

/** Шапка страницы: надзаголовок, заголовок, подпись и главная кнопка. */
export function PageHeader({ id, eyebrow, title, subtitle, action }: Props) {
  return (
    <section className={styles.hero} aria-labelledby={id}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 id={id} className={styles.title}>
          {title}
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>
      {action && (
        <Link to={action.to} className={styles.action}>
          {action.label}
        </Link>
      )}
    </section>
  )
}
