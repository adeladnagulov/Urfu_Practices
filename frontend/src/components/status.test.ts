// Запуск: npm test
import assert from 'node:assert/strict'
import { filterByStatus } from './status.ts'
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
