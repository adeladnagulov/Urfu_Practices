import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { fetchCurrentUser } from '../api/student'
import type { CurrentUser } from '../api/types'
import { ArrowUpRightIcon } from '../components/icons'
import { Logo } from '../components/Logo'
import { initials } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { studentNav } from './navigation'
import type { LayoutContext } from './userContext'
import styles from './AppLayout.module.css'

export function AppLayout() {
  const { pathname } = useLocation()
  const loaded = useAsync(fetchCurrentUser)
  // После сохранения профиля шапка показывает новые данные без перезагрузки
  const [edited, setEdited] = useState<CurrentUser | null>(null)
  const user = edited ?? (loaded.status === 'success' ? loaded.data : null)
  const context: LayoutContext = { user, setUser: setEdited }
  const current = studentNav.find((item) =>
    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
  )

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <a href="https://urfu.ru/" className={styles.brand} aria-label="Уральский федеральный университет">
          <Logo className={styles.logo} />
          <span className={styles.university}>
            <span className={styles.universityName}>Уральский федеральный университет</span>
            <span className={styles.universityNote}>имени первого Президента России Б. Н. Ельцина</span>
          </span>
        </a>

        <div className={styles.service}>
          <p className={styles.serviceName}>Практическая подготовка</p>
          <p className={styles.serviceNote}>Институт радиоэлектроники и информационных технологий — РТФ</p>
        </div>

        <span className={styles.prototype}>Учебный прототип</span>
      </header>

      <aside className={styles.sidebar}>
        <p className={styles.sidebarTitle} id="cabinet-nav">
          Личный кабинет
        </p>
        <nav aria-labelledby="cabinet-nav">
          <ul className={styles.nav}>
            {studentNav.map(({ to, label, Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
                >
                  <Icon className={styles.navIcon} />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <p className={styles.footerTitle}>ИРИТ–РТФ</p>
          <p>Учебная практика</p>
          <p className={styles.footerNote}>2025 / 2026 учебный год</p>
        </div>
      </aside>

      <div className={styles.topbar}>
        <nav aria-label="Навигационная цепочка" className={styles.breadcrumbs}>
          <span className={styles.crumbRoot}>Практическая подготовка</span>
          <span aria-current="page" className={styles.crumbCurrent}>
            {current?.label ?? 'Страница'}
          </span>
        </nav>

        <div className={styles.account}>
          {user && (
            <>
              <span className={styles.avatar} aria-hidden="true">
                {initials(user.full_name)}
              </span>
              <span className={styles.accountText}>
                <span className={styles.accountName}>{user.full_name}</span>
                <span className={styles.accountRole}>{user.position}</span>
              </span>
            </>
          )}
          {/* TODO: POST /api/v1/auth/logout и переход на страницу входа */}
          <button type="button" className={styles.logout}>
            Выйти
            <ArrowUpRightIcon />
          </button>
        </div>
      </div>

      <main className={styles.main}>
        <Outlet context={context} />
      </main>
    </div>
  )
}
