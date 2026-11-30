// Типы ответов API по docs/API_CONTRACTS.md (поля в snake_case, ID — UUID-строки).

export type Role = 'STUDENT' | 'CURATOR'

export type StudentState =
  | 'not_submitted'
  | 'overdue'
  | 'submitted'
  | 'under_review'
  | 'revision_required'
  | 'graded'

export type AssignmentType = 'task' | 'report'

export interface CurrentUser {
  id: string
  email: string
  full_name: string
  role: Role
  /** Подпись профиля под именем: «Студент · РИ-330944» */
  position: string
}

export interface GroupShort {
  id: string
  name: string
  start_date: string
  end_date: string
}

export interface AssignmentShort {
  id: string
  title: string
  type: AssignmentType
  deadline: string
  max_score: number
}

/** GET /api/v1/dashboard для роли STUDENT */
export interface StudentDashboard {
  role: 'STUDENT'
  group: GroupShort
  counters: {
    to_submit: number
    overdue: number
    on_review: number
    graded: number
    revision_required: number
    total: number
  }
  total_score: number
  total_max_score: number
  upcoming_deadlines: Array<{
    assignment: AssignmentShort
    student_state: StudentState
  }>
}

/** Элемент GET /api/v1/assignments для роли STUDENT */
export interface StudentAssignment extends AssignmentShort {
  description: string
  /** Навыки для портфолио; поле предложено в контракте (раздел 10.5) */
  tags: string[]
  student_state: StudentState
  my_submission: {
    id: string
    attempt_no: number
    status: Exclude<StudentState, 'not_submitted' | 'overdue'>
    submitted_at: string
    score: number | null
  } | null
}

export interface ChatUser {
  id: string
  full_name: string
  role: 'STUDENT' | 'CURATOR' | 'ADMIN'
  /** Подпись под именем: «Наставник · Контур» */
  position: string
}

export interface Message {
  id: string
  author_id: string
  text: string
  created_at: string
}

/** Элемент GET /api/v1/conversations (по образцу раздела 10.6 контракта) */
export interface Conversation {
  user: ChatUser
  last_message: Message | null
  unread_count: number
}
