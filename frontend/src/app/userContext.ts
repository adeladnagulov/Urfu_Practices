import { useOutletContext } from 'react-router'
import type { CurrentUser } from '../api/types'

/** Что каркас (AppLayout) передаёт страницам через <Outlet context>. */
export interface LayoutContext {
  user: CurrentUser | null
  /** Обновить пользователя в шапке после сохранения профиля */
  setUser: (user: CurrentUser) => void
}

export function useCurrentUser(): LayoutContext {
  return useOutletContext<LayoutContext>()
}
