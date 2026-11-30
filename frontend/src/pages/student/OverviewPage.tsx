import { Link } from 'react-router'
import { fetchMyAssignments, fetchStudentDashboard } from '../../api/student'
import type { StudentAssignment, StudentDashboard } from '../../api/types'
import { ArrowRightIcon } from '../../components/icons'
import { useCurrentUser } from '../../app/userContext'
import { PageHeader } from '../../components/PageHeader'
import { nextToSubmit } from '../../components/status'
import { TaskList } from '../../components/TaskList'
import { dayAndMonth, formatDate, formatPeriod } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import styles from './OverviewPage.module.css'

function loadOverview() {
  return Promise.all([fetchStudentDashboard(), fetchMyAssignments()])
}

export function OverviewPage() {
  // Пользователь уже загружен каркасом (AppLayout) — второй запрос /auth/me не нужен.
  const { user } = useCurrentUser()
  const state = useAsync(loadOverview)

  if (state.status === 'loading') {
    return <p className={styles.status}>Загружаем обзор…</p>
  }
  if (state.status === 'error') {
    return (
      <p className={styles.status} role="alert">
        Не удалось загрузить обзор: {state.error.message}. Обновите страницу.
      </p>
    )
  }

  const [dashboard, assignments] = state.data
  const firstName = user?.full_name.split(' ')[0]
  const groupName = dashboard.group.name
  // Как на «Заданиях»: кнопка сразу открывает форму сдачи ближайшего задания
  const toSubmit = nextToSubmit(assignments)

  return (
    <>
      <PageHeader
        id="overview-title"
        eyebrow={`Студент · ${groupName}`}
        title={firstName ? `Добрый день, ${firstName}` : 'Добрый день'}
        subtitle={`Учебная практика · ${formatPeriod(dashboard.group.start_date, dashboard.group.end_date)} · ${groupName}`}
        action={{ to: toSubmit ? `/tasks/${toSubmit.id}` : '/tasks', label: 'Загрузить результат' }}
      />

      <Stats dashboard={dashboard} />

      <div className={styles.columns}>
        <Assignments items={assignments.slice(0, 3)} />
        <Progress dashboard={dashboard} />
      </div>

      <section className={styles.portfolio} aria-labelledby="portfolio-title">
        <div>
          <h2 id="portfolio-title" className={styles.portfolioTitle}>
            Результаты практики — в портфолио
          </h2>
          <p className={styles.portfolioText}>Принятые работы появляются здесь автоматически.</p>
        </div>
        <Link to="/portfolio" className={styles.secondaryAction}>
          Открыть портфолио
        </Link>
      </section>
    </>
  )
}

function Stats({ dashboard }: { dashboard: StudentDashboard }) {
  const { counters } = dashboard
  const stats = [
    { label: 'Баллы', value: `${dashboard.total_score} / ${dashboard.total_max_score}`, tone: styles.statBlue },
    { label: 'Принято', value: `${counters.graded} из ${counters.total}`, tone: styles.statGreen },
    { label: 'На проверке', value: String(counters.on_review), tone: styles.statAmber },
    { label: 'На доработке', value: String(counters.revision_required), tone: styles.statSlate },
  ]

  return (
    <dl className={styles.stats}>
      {stats.map(({ label, value, tone }) => (
        <div key={label} className={`${styles.stat} ${tone}`}>
          <dt className={styles.statLabel}>{label}</dt>
          <dd className={styles.statValue}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Assignments({ items }: { items: StudentAssignment[] }) {
  return (
    <section className={`${styles.panel} ${styles.assignments}`} aria-labelledby="assignments-title">
      <header className={styles.panelHead}>
        <h2 id="assignments-title" className={styles.panelTitle}>
          Мои задания
        </h2>
        <Link to="/tasks" className={styles.moreLink}>
          Смотреть все <ArrowRightIcon />
        </Link>
      </header>

      {items.length === 0 ? (
        <p className={styles.empty}>Заданий пока нет — куратор опубликует их здесь.</p>
      ) : (
        <TaskList items={items} />
      )}
    </section>
  )
}

function Progress({ dashboard }: { dashboard: StudentDashboard }) {
  const { graded, total } = dashboard.counters
  const percent = total === 0 ? 0 : Math.round((graded / total) * 100)

  return (
    <section className={styles.panel} aria-labelledby="progress-title">
      <header className={styles.panelHead}>
        <h2 id="progress-title" className={styles.panelTitle}>
          Прогресс практики
        </h2>
        <span className={styles.percent}>{percent}%</span>
      </header>

      <div
        className={styles.track}
        role="progressbar"
        aria-label="Принято работ"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <span className={styles.trackFill} style={{ width: `${percent}%` }} />
      </div>
      <p className={styles.progressRow}>
        <span>Принято работ</span>
        <span className={styles.progressValue}>
          {graded} из {total}
        </span>
      </p>

      <h3 className={styles.deadlinesTitle}>Сроки сдачи</h3>
      <ul className={styles.deadlines}>
        {dashboard.upcoming_deadlines.map(({ assignment }) => {
          const { day, month } = dayAndMonth(assignment.deadline)
          return (
            <li key={assignment.id} className={styles.deadline}>
              <span className={styles.dateBox} aria-hidden="true">
                <span className={styles.dateDay}>{day}</span>
                <span className={styles.dateMonth}>{month}</span>
              </span>
              <span>
                <span className={styles.deadlineTitle}>{assignment.title}</span>
                <span className={styles.deadlineDate}>{formatDate(assignment.deadline)}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
