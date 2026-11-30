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

/** Варианты фильтра «Статус» на странице заданий; value хранится в ?status= */
export const statusFilters: Array<{ value: string; label: string; states: StudentState[] }> = [
  { value: 'progress', label: 'В работе', states: ['not_submitted'] },
  { value: 'overdue', label: 'Просрочено', states: ['overdue'] },
  { value: 'review', label: 'На проверке', states: ['submitted', 'under_review'] },
  { value: 'revision', label: 'На доработке', states: ['revision_required'] },
  { value: 'done', label: 'Принято', states: ['graded'] },
]

/** Задания под выбранный фильтр; неизвестный или пустой фильтр — все задания. */
export function filterByStatus<T extends { student_state: StudentState }>(items: T[], value: string | null): T[] {
  const filter = statusFilters.find((f) => f.value === value)
  return filter ? items.filter((item) => filter.states.includes(item.student_state)) : items
}

/** Ближайшее задание, которое можно сдать, — для кнопки «Загрузить результат» (список отсортирован по сроку) */
export function nextToSubmit<T extends { id: string; student_state: StudentState }>(items: T[]): T | undefined {
  return items.find((a) => a.student_state === 'not_submitted' || a.student_state === 'revision_required')
}
