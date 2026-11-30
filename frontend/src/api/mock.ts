// Заглушки вместо бэкенда. Данные повторяют макет «Обзор» студента.
import type { Attempt, ChatUser, CurrentUser, Message, StudentAssignment, StudentDashboard, TaskComment } from './types'

export const mockCurrentUser: CurrentUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'ivanov@urfu.me',
  full_name: 'Алексей Иванов',
  role: 'STUDENT',
  position: 'Студент · РИ-330944',
}

const group = {
  id: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  name: 'РИ-330944',
  start_date: '2026-06-01',
  end_date: '2026-06-28',
}

export const mockAssignments: StudentAssignment[] = [
  {
    id: 'a1',
    title: 'Прототип личного кабинета',
    description:
      'Спроектируйте кабинет студента: задания, сроки сдачи, обратная связь и баллы. Приложите ссылку на прототип или файл с экранами.',
    tags: ['Вёрстка', 'React'],
    type: 'task',
    deadline: '2026-06-18T18:59:00Z',
    max_score: 15,
    student_state: 'not_submitted',
    my_submission: null,
  },
  {
    id: 'a2',
    title: 'Отчёт о выполненной работе',
    description: 'Опишите выполненные задачи, использованные технологии и выводы по практике.',
    tags: ['Документация'],
    type: 'report',
    deadline: '2026-06-20T18:59:00Z',
    max_score: 10,
    student_state: 'under_review',
    my_submission: {
      id: 's2',
      attempt_no: 1,
      status: 'under_review',
      submitted_at: '2026-06-15T10:42:00Z',
      score: null,
    },
  },
  {
    id: 'a3',
    title: 'Развернуть проект на сервере',
    description: 'Подготовьте инструкцию по запуску и разверните приложение. Опишите окружение и выполненные проверки.',
    tags: ['Git', 'Развёртывание'],
    type: 'task',
    deadline: '2026-06-24T18:59:00Z',
    max_score: 12,
    student_state: 'graded',
    my_submission: {
      id: 's3',
      attempt_no: 1,
      status: 'graded',
      submitted_at: '2026-06-14T09:00:00Z',
      score: 12,
    },
  },
]

/** Дашборд считается из заданий, чтобы после сдачи работы счётчики на «Обзоре» менялись */
export function buildMockDashboard(): StudentDashboard {
  const count = (...states: StudentAssignment['student_state'][]) =>
    mockAssignments.filter((a) => states.includes(a.student_state)).length
  return {
    role: 'STUDENT',
    group,
    counters: {
      to_submit: count('not_submitted'),
      overdue: count('overdue'),
      on_review: count('submitted', 'under_review'),
      graded: count('graded'),
      revision_required: count('revision_required'),
      total: mockAssignments.length,
    },
    total_score: mockAssignments.reduce((sum, a) => sum + (a.my_submission?.score ?? 0), 0),
    total_max_score: mockAssignments.reduce((sum, a) => sum + a.max_score, 0),
    upcoming_deadlines: mockAssignments.map((a) => ({
      assignment: { id: a.id, title: a.title, type: a.type, deadline: a.deadline, max_score: a.max_score },
      student_state: a.student_state,
    })),
  }
}

const curator: ChatUser = { id: 'u-curator', full_name: 'Анна Петрова', role: 'CURATOR', position: 'Наставник · Контур' }
const methodist: ChatUser = { id: 'u-admin', full_name: 'Елена Смирнова', role: 'ADMIN', position: 'Методист · УрФУ' }

export const mockChatUsers: ChatUser[] = [curator, methodist]

/** Переписка по id собеседника; отправленные сообщения дописываются сюда же. */
export const mockMessages: Record<string, Message[]> = {
  [curator.id]: [
    {
      id: 'm1',
      author_id: curator.id,
      text: 'Алексей, отчёт получила. Обратную связь оставлю в задании.',
      created_at: '2026-06-15T06:00:00Z',
    },
  ],
  [methodist.id]: [],
}

// Демо-файл для «Скачать демо-артефакт»: создаётся в браузере, на сервер ничего не загружается
const demoFile = (name: string, text: string) => ({
  original_name: name,
  size_bytes: text.length,
  download_url: typeof URL.createObjectURL === 'function' ? URL.createObjectURL(new Blob([text])) : '#',
})

/** История сдачи по id задания */
export const mockAttempts: Record<string, Attempt[]> = {
  a2: [
    {
      number: 1,
      submitted_at: '2026-06-15T05:42:00Z',
      link: null,
      comment: 'Отчёт по итогам двух недель.',
      file: demoFile('Отчёт.txt', 'Отчёт о выполненной работе (демо)'),
    },
  ],
  a3: [
    {
      number: 1,
      submitted_at: '2026-06-14T04:00:00Z',
      link: null,
      comment: 'Инструкция по запуску готова.',
      file: demoFile('deploy.txt', 'Инструкция по развёртыванию (демо)'),
    },
  ],
}

export const mockComments: Record<string, TaskComment[]> = {
  a3: [
    {
      id: 'c1',
      author: { id: curator.id, full_name: curator.full_name },
      text: 'Инструкция понятная, все шаги воспроизводятся.',
      created_at: '2026-06-14T07:00:00Z',
    },
  ],
}
