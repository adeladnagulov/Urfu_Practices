import { NavLink, Outlet, useLocation } from 'react-router'
import { fetchCurrentUser } from '../api/student'
import { ArrowUpRightIcon } from '../components/icons'
import { Logo } from '../components/Logo'
import { initials } from '../lib/format'
import { useAsync } from '../lib/useAsync'
import { studentNav } from './navigation'
import styles from './AppLayout.module.css'

// Пока нет авторизации, группа студента — заглушка (придёт из GET /auth/me).
const GROUP_NAME = 'РИ-330944'

export function AppLayout() {
  const { pathname } = useLocation()
  const user = useAsync(fetchCurrentUser)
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
          {user.status === 'success' && (
            <>
              <span className={styles.avatar} aria-hidden="true">
                {initials(user.data.full_name)}
              </span>
              <span className={styles.accountText}>
                <span className={styles.accountName}>{user.data.full_name}</span>
                <span className={styles.accountRole}>Студент · {GROUP_NAME}</span>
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
        <Outlet context={user.status === 'success' ? user.data : null} />
      </main>
    </div>
  )
}
