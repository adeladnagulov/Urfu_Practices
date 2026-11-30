import type { StudentState } from '../api/types'
import { studentStateView } from './status'
import styles from './StatusBadge.module.css'

/** `label` заменяет стандартную подпись статуса, цвет остаётся по статусу. */
export function StatusBadge({ state, label }: { state: StudentState; label?: string }) {
  const view = studentStateView[state]
  return <span className={`${styles.badge} ${styles[view.tone]}`}>{label ?? view.label}</span>
}
