import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { GradesPage } from './pages/student/GradesPage'
import { MessagesPage } from './pages/student/MessagesPage'
import { OverviewPage } from './pages/student/OverviewPage'
import { PortfolioPage } from './pages/student/PortfolioPage'
import { ProfilePage } from './pages/student/ProfilePage'
import { TaskModal } from './pages/student/TaskModal'
import { TasksPage } from './pages/student/TasksPage'
import './index.css'

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: 'tasks', element: <TasksPage />, children: [{ path: ':id', element: <TaskModal /> }] },
      { path: 'grades', element: <GradesPage /> },
      { path: 'portfolio', element: <PortfolioPage /> },
      { path: 'messages', element: <MessagesPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <PlaceholderPage title="Страница не найдена" /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
