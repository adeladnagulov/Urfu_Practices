// Запуск: npm test
import assert from 'node:assert/strict'
import { toCsv } from './csv.ts'

assert.equal(toCsv([['a', 1], ['b', 2]]), '﻿a;1\r\nb;2', 'BOM, «;» и перевод строки Windows')
assert.equal(toCsv([['Отчёт; итог']]), '﻿"Отчёт; итог"', 'разделитель внутри значения — в кавычках')
assert.equal(toCsv([['Иван "Ваня"']]), '﻿"Иван ""Ваня"""', 'кавычки удваиваются')
assert.equal(toCsv([['—', '']]), '﻿—;', 'пустые значения сохраняются')
