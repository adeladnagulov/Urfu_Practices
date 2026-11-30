// Слой запросов. Пока возвращает заглушки; при подключении бэкенда
// здесь появятся вызовы fetch к /api/v1/... с тем же типом результата.
import { mockAssignments, mockCurrentUser, mockStudentDashboard } from './mock'
import type { CurrentUser, StudentAssignment, StudentDashboard } from './types'

const delay = <T,>(data: T, ms = 300) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(data)), ms))

/** GET /api/v1/auth/me */
export function fetchCurrentUser(): Promise<CurrentUser> {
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
