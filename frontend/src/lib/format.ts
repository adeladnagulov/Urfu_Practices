const TZ = 'Asia/Yekaterinburg'

/** 18.06.2026 */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: TZ,
  }).format(new Date(iso))
}

/** 15.06.2026, 11:00 */
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TZ,
  }).format(new Date(iso))
}

/** День и месяц для плашки срока: { day: '18', month: 'июнь' } */
export function dayAndMonth(iso: string): { day: string; month: string } {
  const date = new Date(iso)
  const day = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', timeZone: TZ }).format(date)
  const month = new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: TZ }).format(date)
  return { day, month }
}

/** 01–28 июня 2026 (даты группы приходят как YYYY-MM-DD) */
export function formatPeriod(start: string, end: string): string {
  const s = new Date(`${start}T00:00:00`)
  const e = new Date(`${end}T00:00:00`)
  if (s.getMonth() !== e.getMonth() || s.getFullYear() !== e.getFullYear()) {
    return `${formatDate(start)} – ${formatDate(end)}`
  }
  const pad = (d: Date) => String(d.getDate()).padStart(2, '0')
  // «28 июня» → «июня»: месяц в родительном падеже
  const genitive = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' })
    .format(e)
    .split(' ')[1]
  return `${pad(s)}–${pad(e)} ${genitive} ${e.getFullYear()}`
}

/** балл / балла / баллов */
export function pluralPoints(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'балл'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'балла'
  return 'баллов'
}

export function initials(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')
}
