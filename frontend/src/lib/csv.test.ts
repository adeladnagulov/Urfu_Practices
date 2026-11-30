// Запуск: npm test
import assert from 'node:assert/strict'
import { toCsv } from './csv.ts'

const BOM = '﻿'

assert.equal(toCsv([['a', 1], ['b', 2]]), `${BOM}a;1\r\nb;2`, 'BOM, «;» и перевод строки Windows')
assert.equal(toCsv([['Отчёт; итог']]), `${BOM}"Отчёт; итог"`, 'разделитель внутри значения — в кавычках')
assert.equal(toCsv([['Иван "Ваня"']]), `${BOM}"Иван ""Ваня"""`, 'кавычки удваиваются')
assert.equal(toCsv([['—', '']]), `${BOM}—;`, 'пустые значения сохраняются')
assert.equal(toCsv([['=HYPERLINK("x")']]), `${BOM}"'=HYPERLINK(""x"")"`, 'формула превращается в текст')
assert.equal(toCsv([['+7 900', '-1', '@a']]), `${BOM}'+7 900;'-1;'@a`, 'опасные первые символы экранируются')
assert.equal(toCsv([['\tcmd']]), `${BOM}'\tcmd`, 'таб в начале тоже')
assert.equal(toCsv([[-5]]), `${BOM}-5`, 'числа не трогаем')
