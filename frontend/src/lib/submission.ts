// Ограничения файла — по контракту (раздел 3.3): PDF, DOCX или ZIP, до 20 000 000 байт.
export const MAX_FILE_BYTES = 20_000_000
export const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'zip']

/** Текст ошибки формы «Сдать результат» или null, если всё верно. Сервер проверяет файл ещё раз — по содержимому. */
export function validateSubmission(link: string, file: { name: string; size: number } | null): string | null {
  const url = link.trim()
  if (!url && !file) return 'Укажите ссылку или приложите файл.'
  if (url && !/^https?:\/\/\S+\.\S+/i.test(url)) return 'Ссылка должна начинаться с http:// или https://.'
  if (file) {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
    if (!ALLOWED_EXTENSIONS.includes(ext)) return 'Нужен файл PDF, DOCX или ZIP.'
    if (file.size === 0) return 'Файл пустой.'
    if (file.size > MAX_FILE_BYTES) return 'Файл больше 20 МБ.'
  }
  return null
}
