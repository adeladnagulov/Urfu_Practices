import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './PageHeader.module.css'

interface Props {
  id: string
  eyebrow: string
  title: ReactNode
  subtitle: ReactNode
  /** Главная кнопка справа (розовая): ссылка или действие на странице */
  action?: { label: string } & ({ to: string } | { onClick: () => void })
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
      {action &&
        ('to' in action ? (
          <Link to={action.to} className={`btn btn-primary ${styles.action}`}>
            {action.label}
          </Link>
        ) : (
          <button type="button" onClick={action.onClick} className={`btn btn-primary ${styles.action}`}>
            {action.label}
          </button>
        ))}
    </section>
  )
}
