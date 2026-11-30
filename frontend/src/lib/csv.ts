// Разделитель «;» и BOM — чтобы русский Excel открыл файл без мастера импорта.
const SEP = ';'
const BOM = '﻿'

function cell(value: string | number): string {
  // Защита от формул: Excel выполняет текст, начинающийся с = + - @ (а также с таба и CR)
  const s = typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value)
  return /[";\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

export function toCsv(rows: Array<Array<string | number>>): string {
  return BOM + rows.map((row) => row.map(cell).join(SEP)).join('\r\n')
}

/** Скачивание текста файлом без запроса к серверу. */
export function downloadText(text: string, fileName: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Сразу отзывать нельзя: Firefox и Safari начинают загрузку асинхронно и могут её отменить
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
