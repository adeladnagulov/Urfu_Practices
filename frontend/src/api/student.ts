// Слой запросов. Пока возвращает заглушки; при подключении бэкенда
// здесь появятся вызовы fetch к /api/v1/... с тем же типом результата.
import {
  mockAssignments,
  mockAttempts,
  mockChatUsers,
  mockComments,
  mockCurrentUser,
  mockMessages,
  buildMockDashboard,
} from './mock'
import type {
  Conversation,
  CurrentUser,
  Message,
  StudentAssignment,
  StudentAssignmentDetail,
  StudentDashboard,
  SubmissionInput,
  TaskComment,
} from './types'

// Копия снимается в момент запроса, как у настоящего сервера: изменения после запроса в ответ не попадают
const delay = <T,>(data: T, ms = 300) => {
  const snapshot = structuredClone(data)
  return new Promise<T>((resolve) => setTimeout(() => resolve(snapshot), ms))
}

/** GET /api/v1/auth/me */
export function fetchCurrentUser(): Promise<CurrentUser> {
  return delay(mockCurrentUser)
}

// shortcut: у студента в контракте нет правки профиля — путь по образцу /admin/profile (раздел 10.7)
/** PATCH /api/v1/profile */
export function updateProfile(changes: Pick<CurrentUser, 'full_name' | 'position'>): Promise<CurrentUser> {
  Object.assign(mockCurrentUser, changes)
  return delay(mockCurrentUser)
}

/** GET /api/v1/dashboard */
export function fetchStudentDashboard(): Promise<StudentDashboard> {
  return delay(buildMockDashboard())
}

/** GET /api/v1/assignments?sort=deadline&page_size={limit}; без limit — все задания */
export function fetchMyAssignments(limit?: number): Promise<StudentAssignment[]> {
  return delay(mockAssignments.slice(0, limit))
}

// shortcut: эндпоинтов переписки для студента в контракте ещё нет — пути по образцу /admin/conversations (раздел 10.6)

/** GET /api/v1/conversations */
export function fetchConversations(): Promise<Conversation[]> {
  return delay(
    mockChatUsers.map((user) => ({ user, last_message: mockMessages[user.id]?.at(-1) ?? null, unread_count: 0 })),
  )
}

/** GET /api/v1/conversations/{user_id}/messages */
export function fetchMessages(userId: string): Promise<Message[]> {
  return delay(mockMessages[userId] ?? [])
}

/** POST /api/v1/conversations/{user_id}/messages */
export function sendMessage(userId: string, text: string): Promise<Message> {
  const message: Message = {
    id: crypto.randomUUID(),
    author_id: mockCurrentUser.id,
    text,
    created_at: new Date().toISOString(),
  }
  ;(mockMessages[userId] ??= []).push(message)
  return delay(message)
}

function findAssignment(id: string): StudentAssignment {
  const assignment = mockAssignments.find((a) => a.id === id)
  if (!assignment) throw new Error('задание не найдено')
  return assignment
}

/** GET /api/v1/assignments/{id} */
export async function fetchAssignment(id: string): Promise<StudentAssignmentDetail> {
  const assignment = findAssignment(id)
  return delay({ ...assignment, attempts: mockAttempts[id] ?? [], comments: mockComments[id] ?? [] })
}

/** POST /api/v1/assignments/{id}/submissions — multipart: file, link, comment */
export async function submitResult(id: string, input: SubmissionInput): Promise<void> {
  const assignment = findAssignment(id)
  const attempts = (mockAttempts[id] ??= [])
  const submittedAt = new Date().toISOString()
  attempts.push({
    number: attempts.length + 1,
    submitted_at: submittedAt,
    link: input.link || null,
    comment: input.comment || null,
    // shortcut: файл живёт только в этой вкладке (blob-URL); при подключении бэкенда — multipart-загрузка
    file: input.file
      ? { original_name: input.file.name, size_bytes: input.file.size, download_url: URL.createObjectURL(input.file) }
      : null,
  })
  assignment.student_state = 'submitted'
  assignment.my_submission = { id: `s-${id}-${attempts.length}`, attempt_no: attempts.length, status: 'submitted', submitted_at: submittedAt, score: null }
  await delay(null)
}

/** POST /api/v1/assignments/{id}/comments */
export function addTaskComment(id: string, text: string): Promise<TaskComment> {
  findAssignment(id)
  const comment: TaskComment = {
    id: crypto.randomUUID(),
    author: { id: mockCurrentUser.id, full_name: mockCurrentUser.full_name },
    text,
    created_at: new Date().toISOString(),
  }
  ;(mockComments[id] ??= []).push(comment)
  return delay(comment)
}
