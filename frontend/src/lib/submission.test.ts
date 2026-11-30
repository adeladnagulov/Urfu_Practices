// Запуск: npm test
import assert from 'node:assert/strict'
import { MAX_FILE_BYTES, validateSubmission } from './submission.ts'

const file = (name: string, size = 100) => ({ name, size })

assert.equal(validateSubmission('', null), 'Укажите ссылку или приложите файл.')
assert.equal(validateSubmission('   ', null), 'Укажите ссылку или приложите файл.', 'пробелы — не ссылка')
assert.equal(validateSubmission('https://figma.com/file/1', null), null)
assert.equal(validateSubmission('figma.com/file', null), 'Ссылка должна начинаться с http:// или https://.')
assert.equal(validateSubmission('javascript:alert(1)', null), 'Ссылка должна начинаться с http:// или https://.')
assert.equal(validateSubmission('', file('Отчёт.PDF')), null, 'расширение без учёта регистра')
assert.equal(validateSubmission('', file('screens.png')), 'Нужен файл PDF, DOCX или ZIP.')
assert.equal(validateSubmission('', file('a.zip', 0)), 'Файл пустой.')
assert.equal(validateSubmission('', file('a.zip', MAX_FILE_BYTES)), null, 'ровно 20 000 000 байт — можно')
assert.equal(validateSubmission('', file('a.zip', MAX_FILE_BYTES + 1)), 'Файл больше 20 МБ.')
