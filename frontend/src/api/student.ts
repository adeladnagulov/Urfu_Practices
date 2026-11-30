// Слой запросов. Пока возвращает заглушки; при подключении бэкенда
// здесь появятся вызовы fetch к /api/v1/... с тем же типом результата.
import { mockAssignments, mockChatUsers, mockCurrentUser, mockMessages, mockStudentDashboard } from './mock'
import type { Conversation, CurrentUser, Message, StudentAssignment, StudentDashboard } from './types'

const delay = <T,>(data: T, ms = 300) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(data)), ms))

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
  return delay(mockStudentDashboard)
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
