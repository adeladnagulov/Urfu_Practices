import type { StudentState } from '../api/types'

export type StatusTone = 'progress' | 'review' | 'done' | 'revision' | 'overdue'

/** Как состояние задания называется и окрашивается в интерфейсе студента. */
export const studentStateView: Record<StudentState, { label: string; tone: StatusTone }> = {
  not_submitted: { label: 'В работе', tone: 'progress' },
  overdue: { label: 'Просрочено', tone: 'overdue' },
  submitted: { label: 'На проверке', tone: 'review' },
  under_review: { label: 'На проверке', tone: 'review' },
  revision_required: { label: 'На доработке', tone: 'revision' },
  graded: { label: 'Принято', tone: 'done' },
}
