import type { StudentState } from '../api/types'
import { studentStateView } from './status'
import styles from './StatusBadge.module.css'

export function StatusBadge({ state }: { state: StudentState }) {
  const { label, tone } = studentStateView[state]
  return <span className={`${styles.badge} ${styles[tone]}`}>{label}</span>
}
