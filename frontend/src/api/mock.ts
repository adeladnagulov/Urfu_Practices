// Заглушки вместо бэкенда. Данные повторяют макет «Обзор» студента.
import type { ChatUser, CurrentUser, Message, StudentAssignment, StudentDashboard } from './types'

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
    description: 'Сверстайте личный кабинет студента по макету: обзор, задания, оценки.',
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

export const mockStudentDashboard: StudentDashboard = {
  role: 'STUDENT',
  group,
  counters: { to_submit: 1, overdue: 0, on_review: 1, graded: 1, revision_required: 0, total: 3 },
  total_score: 12,
  total_max_score: 37,
  upcoming_deadlines: mockAssignments.map((a) => ({
    assignment: { id: a.id, title: a.title, type: a.type, deadline: a.deadline, max_score: a.max_score },
    student_state: a.student_state,
  })),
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
