// Запуск: npm test
import assert from 'node:assert/strict'
import { filterByStatus, nextToSubmit } from './status.ts'
import type { StudentState } from '../api/types'

const items = (['not_submitted', 'submitted', 'under_review', 'graded', 'overdue'] as StudentState[]).map(
  (student_state, i) => ({ id: String(i), student_state }),
)
const ids = (value: string | null) => filterByStatus(items, value).map((x) => x.id).join(',')

assert.equal(ids(null), '0,1,2,3,4', 'без фильтра — все задания')
assert.equal(ids('unknown'), '0,1,2,3,4', 'неизвестный фильтр из адреса — все задания')
assert.equal(ids('review'), '1,2', '«На проверке» — submitted и under_review')
assert.equal(ids('progress'), '0')
assert.equal(ids('done'), '3')
assert.equal(ids('revision'), '')

assert.equal(nextToSubmit(items)?.id, '0', 'первое несданное по порядку срока')
assert.equal(nextToSubmit(items.filter((x) => x.student_state === 'graded')), undefined, 'сдавать нечего')
assert.equal(
  nextToSubmit([{ id: 'r', student_state: 'revision_required' as StudentState }])?.id,
  'r',
  'возвращённое на доработку тоже можно сдать',
)
