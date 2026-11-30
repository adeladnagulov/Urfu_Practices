import { Outlet, useSearchParams } from 'react-router'
import { fetchMyAssignments, fetchStudentDashboard } from '../../api/student'
import { useCurrentUser } from '../../app/userContext'
import { PageHeader } from '../../components/PageHeader'
import { TaskList } from '../../components/TaskList'
import { filterByStatus, statusFilters } from '../../components/status'
import { useAsync } from '../../lib/useAsync'
import styles from './TasksPage.module.css'
import type { TaskOutletContext } from './TaskModal'

// shortcut: группа берётся из дашборда; когда /auth/me начнёт отдавать группу, второй запрос не понадобится
function loadTasks() {
  return Promise.all([fetchMyAssignments(), fetchStudentDashboard()])
}

export function TasksPage() {
  const layout = useCurrentUser()
  const state = useAsync(loadTasks)
  // Карточка задания (/tasks/:id) открывается поверх списка; после сдачи список перечитывается
  const context: TaskOutletContext = { ...layout, onTaskChanged: state.reload }
  const modal = <Outlet context={context} />
  // Фильтр живёт в адресе (?status=review), чтобы переживать обновление страницы и «назад»
  const [params, setParams] = useSearchParams()
  const status = params.get('status')

  if (state.status === 'loading') {
    return (
      <>
        <p className={styles.status}>Загружаем задания…</p>
        {modal}
      </>
    )
  }
  if (state.status === 'error') {
    return (
      <>
        <p className={styles.status} role="alert">
          Не удалось загрузить задания: {state.error.message}. Обновите страницу.
        </p>
        {modal}
      </>
    )
  }

  const [assignments, dashboard] = state.data
  const visible = filterByStatus(assignments, status)
  // Кнопка ведёт к ближайшему заданию, которое ещё можно сдать
  const toSubmit = assignments.find((a) => a.student_state === 'not_submitted' || a.student_state === 'revision_required')

  return (
    <>
      <PageHeader
        id="tasks-title"
        eyebrow={`Студент · ${dashboard.group.name}`}
        title="Задания"
        subtitle="Откройте задание, чтобы посмотреть результаты и историю."
        action={toSubmit && { to: `/tasks/${toSubmit.id}`, label: 'Загрузить результат' }}
      />

      <section className={styles.panel} aria-label="Список заданий">
        <label className={styles.filter}>
          <span>Статус</span>
          <select
            className={styles.select}
            value={status ?? ''}
            onChange={(e) => setParams(e.target.value ? { status: e.target.value } : {}, { replace: true })}
          >
            <option value="">Все задания</option>
            {statusFilters.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        {visible.length === 0 ? (
          <p className={styles.empty}>
            {assignments.length === 0 ? 'Заданий пока нет — наставник опубликует их здесь.' : 'Нет заданий с таким статусом.'}
          </p>
        ) : (
          <TaskList items={visible} />
        )}
      </section>
      {modal}
    </>
  )
}
