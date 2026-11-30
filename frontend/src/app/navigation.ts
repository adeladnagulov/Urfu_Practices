import type { ComponentType, SVGProps } from 'react'
import {
  GradesIcon,
  HomeIcon,
  MessagesIcon,
  PortfolioIcon,
  ProfileIcon,
  TasksIcon,
} from '../components/icons'

export interface NavItem {
  to: string
  label: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

export const studentNav: NavItem[] = [
  { to: '/', label: 'Обзор', Icon: HomeIcon },
  { to: '/tasks', label: 'Задания', Icon: TasksIcon },
  { to: '/grades', label: 'Оценки', Icon: GradesIcon },
  { to: '/portfolio', label: 'Портфолио', Icon: PortfolioIcon },
  { to: '/messages', label: 'Сообщения', Icon: MessagesIcon },
  { to: '/profile', label: 'Профиль', Icon: ProfileIcon },
]
