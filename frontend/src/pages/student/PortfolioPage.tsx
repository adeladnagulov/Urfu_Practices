import { Link, useOutletContext } from 'react-router'
import { fetchMyAssignments, fetchStudentDashboard } from '../../api/student'
import type { CurrentUser } from '../../api/types'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { pluralPoints } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import styles from './PortfolioPage.module.css'

function loadPortfolio() {
  return Promise.all([fetchMyAssignments(), fetchStudentDashboard()])
}

export function PortfolioPage() {
  const user = useOutletContext<CurrentUser | null>()
  const state = useAsync(loadPortfolio)

  if (state.status === 'loading') {
    return <p className={styles.status}>Загружаем портфолио…</p>
  }
  if (state.status === 'error') {
    return (
      <p className={styles.status} role="alert">
        Не удалось загрузить портфолио: {state.error.message}. Обновите страницу.
      </p>
    )
  }

  const [assignments, dashboard] = state.data
  // В портфолио попадают только принятые наставником работы
  const accepted = assignments.filter((a) => a.student_state === 'graded')

  return (
    <>
      <PageHeader
        id="portfolio-title"
        eyebrow={`Студент · ${dashboard.group.name}`}
        title="Цифровое портфолио"
        subtitle={user?.full_name ?? ''}
        // shortcut: PDF через печать браузера («Сохранить как PDF»); перейти на файл с сервера, когда появится эндпоинт выгрузки
        action={accepted.length > 0 ? { label: 'Скачать портфолио', onClick: () => window.print() } : undefined}
      />

      {accepted.length === 0 ? (
        <p className={styles.status}>Принятых работ пока нет — они появятся здесь после проверки наставником.</p>
      ) : (
        <ul className={styles.grid}>
          {accepted.map((work) => {
            const score = work.my_submission?.score ?? 0
            return (
              <li key={work.id} className={styles.card}>
                <StatusBadge state={work.student_state} label="Принято наставником" />
                <h2 className={styles.title}>{work.title}</h2>
                <p className={styles.description}>{work.description}</p>
                <p className={styles.score}>
                  {score} / {work.max_score} {pluralPoints(work.max_score)}
                </p>
                {work.tags.length > 0 && (
                  <ul className={styles.tags} aria-label="Навыки">
                    {work.tags.map((tag) => (
                      <li key={tag} className={styles.tag}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
                <Link to={`/tasks/${work.id}`} className={styles.open}>
                  Открыть работу
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
