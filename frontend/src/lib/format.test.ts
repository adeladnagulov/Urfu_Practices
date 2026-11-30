// Запуск: npm test
import assert from 'node:assert/strict'
import { formatDateTime, formatPeriod, pluralPoints } from './format.ts'

const points: Array<[number, string]> = [
  [1, 'балл'], [2, 'балла'], [4, 'балла'], [5, 'баллов'], [11, 'баллов'],
  [12, 'баллов'], [14, 'баллов'], [21, 'балл'], [22, 'балла'], [112, 'баллов'],
]
for (const [n, word] of points) assert.equal(pluralPoints(n), word, `pluralPoints(${n})`)

assert.equal(formatPeriod('2026-06-01', '2026-06-28'), '01–28 июня 2026')
assert.equal(formatPeriod('2026-06-20', '2026-07-05'), '20.06.2026 – 05.07.2026')

console.log('format: ok')

assert.equal(formatDateTime('2026-06-15T06:00:00Z'), '15.06.2026, 11:00', 'время по Екатеринбургу (UTC+5)')
