// Разделитель «;» и BOM — чтобы русский Excel открыл файл без мастера импорта.
const SEP = ';'

function cell(value: string | number): string {
  const s = String(value)
  return /[";\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

export function toCsv(rows: Array<Array<string | number>>): string {
  return '﻿' + rows.map((row) => row.map(cell).join(SEP)).join('\r\n')
}

/** Скачивание текста файлом без запроса к серверу. */
export function downloadText(text: string, fileName: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
