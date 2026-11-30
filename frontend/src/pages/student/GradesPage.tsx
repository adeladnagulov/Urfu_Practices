import { useOutletContext } from 'react-router'
import { fetchMyAssignments, fetchStudentDashboard } from '../../api/student'
import type { CurrentUser, StudentAssignment } from '../../api/types'
import { PageHeader } from '../../components/PageHeader'
import { studentStateView } from '../../components/status'
import { downloadText, toCsv } from '../../lib/csv'
import { useAsync } from '../../lib/useAsync'
import styles from './GradesPage.module.css'

function loadGrades() {
  return Promise.all([fetchMyAssignments(), fetchStudentDashboard()])
}

function totals(assignments: StudentAssignment[]) {
  return {
    score: assignments.reduce((sum, a) => sum + (a.my_submission?.score ?? 0), 0),
    max: assignments.reduce((sum, a) => sum + a.max_score, 0),
  }
}

export function GradesPage() {
  const user = useOutletContext<CurrentUser | null>()
  const state = useAsync(loadGrades)

  if (state.status === 'loading') {
    return <p className={styles.status}>Загружаем оценки…</p>
  }
  if (state.status === 'error') {
    return (
      <p className={styles.status} role="alert">
        Не удалось загрузить оценки: {state.error.message}. Обновите страницу.
      </p>
    )
  }

  const [assignments, dashboard] = state.data
  const group = dashboard.group.name
  const name = user?.full_name ?? ''
  const total = totals(assignments)

  function downloadCsv() {
    const header = ['Студент', 'Группа', ...assignments.map((a) => `${a.title} (макс. ${a.max_score})`), 'Итого']
    const row = [
      name,
      group,
      ...assignments.map((a) => a.my_submission?.score ?? studentStateView[a.student_state].label),
      `${total.score} / ${total.max}`,
    ]
    downloadText(toCsv([header, row]), `ведомость-${group}.csv`)
  }

  return (
    <>
      <PageHeader
        id="grades-title"
        eyebrow={`Студент · ${group}`}
        title="Баллы и ведомость"
        subtitle="Баллы выставляются наставником при принятии работы."
        action={assignments.length > 0 ? { label: 'Скачать CSV', onClick: downloadCsv } : undefined}
      />

      <section className={styles.panel} aria-label="Ведомость">
        {assignments.length === 0 ? (
          <p className={styles.status}>Заданий пока нет — баллы появятся после их публикации.</p>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Студент</th>
                  {assignments.map((a) => (
                    <th key={a.id} scope="col">
                      {a.title}
                      <span className={styles.max}>Максимум: {a.max_score}</span>
                    </th>
                  ))}
                  <th scope="col">Итого</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    <span className={styles.name}>{name}</span>
                    <span className={styles.group}>{group}</span>
                  </th>
                  {assignments.map((a) => (
                    <td key={a.id}>
                      <span className={styles.score}>{a.my_submission?.score ?? '—'}</span>
                      <span className={styles.state}>{studentStateView[a.student_state].label}</span>
                    </td>
                  ))}
                  <td className={styles.total}>
                    {total.score} / {total.max}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
