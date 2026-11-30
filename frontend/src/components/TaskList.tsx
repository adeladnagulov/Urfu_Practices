import { Link } from 'react-router'
import type { StudentAssignment } from '../api/types'
import { formatDate, pluralPoints } from '../lib/format'
import { StatusBadge } from './StatusBadge'
import { studentStateView } from './status'
import styles from './TaskList.module.css'

/** Список заданий студента: цветная полоса статуса, срок, баллы и бейдж. */
export function TaskList({ items }: { items: StudentAssignment[] }) {
  return (
    <ul className={styles.list}>
      {items.map((task) => {
        const score = task.my_submission?.score
        return (
          <li key={task.id} className={`${styles.task} ${styles[studentStateView[task.student_state].tone]}`}>
            <div className={styles.body}>
              <h3 className={styles.title}>
                <Link to={`/tasks/${task.id}`}>{task.title}</Link>
              </h3>
              <p className={styles.meta}>
                До {formatDate(task.deadline)} · {score ?? '—'} / {task.max_score} {pluralPoints(task.max_score)}
              </p>
            </div>
            <StatusBadge state={task.student_state} />
          </li>
        )
      })}
    </ul>
  )
}
