import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { api } from '../api/endpoints'
import { homePathFor } from '../auth/roles'
import { useAuth } from '../auth/useAuth'
import { UNREAD_CHANGED } from '../lib/unread'
import { Icon, type IconName } from './Icon'

// Frame of every page after login, as in the designs 5.7_ui-02 … 5.7_ui-12 (Arzum):
// a blue header with the logo (or a back arrow) and the page title, and a tab bar at the bottom.
// The page title is in the header, so the pages themselves have no <h1>.

interface Tab {
  to: string
  label: string
  icon: IconName
}

const CAMPUS_USER_TABS: Tab[] = [
  { to: '/resources', label: 'Search', icon: 'search' },
  { to: '/my-reservations', label: 'My Reservations', icon: 'calendar' },
  { to: '/check-in', label: 'Check In', icon: 'qr' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

const ADMIN_TABS: Tab[] = [
  { to: '/admin/resources', label: 'Resources', icon: 'list' },
  { to: '/admin/approvals', label: 'Approvals', icon: 'ok' },
  { to: '/admin/reports', label: 'Reports', icon: 'chart' },
  { to: '/admin/penalties', label: 'Penalties', icon: 'alert' },
]

/** Title of the page in the header. `back` = the page is opened from another one and shows a back arrow. */
function pageFor(pathname: string): { title: string; back: boolean } {
  if (pathname === '/resources') return { title: 'Search resources', back: false }
  if (pathname.startsWith('/resources/')) return { title: 'Availability', back: true }
  if (pathname === '/reservations/new') return { title: 'Reserve', back: true }
  if (pathname === '/my-reservations') return { title: 'My Reservations', back: false }
  if (pathname === '/check-in') return { title: 'Check In', back: false }
  if (pathname === '/notifications') return { title: 'Notifications', back: true }
  if (pathname === '/profile') return { title: 'Profile', back: false }
  const adminTab = ADMIN_TABS.find((tab) => tab.to === pathname)
  return { title: adminTab?.label ?? 'CampusSlot', back: false }
}

export function Layout() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'RESOURCE_ADMIN'
  const tabs = isAdmin ? ADMIN_TABS : CAMPUS_USER_TABS
  const unread = useUnreadCount(!isAdmin)
  const page = pageFor(pathname)

  // React Router counts the pages opened in this tab (history.state.idx). With nothing to go back to
  // (the page was opened from a link or bookmark), the arrow goes to the home page of the role.
  function goBack() {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (index > 0) navigate(-1)
    else navigate(user ? homePathFor(user.role) : '/')
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-row">
          {page.back ? (
            <button type="button" className="header-back" onClick={goBack} aria-label="Back">
              <Icon name="back" size={26} />
            </button>
          ) : (
            <img className="header-logo" src="/logo-icon.svg" alt="CampusSlot" width={40} height={40} />
          )}
          <h1 className="header-title">{page.title}</h1>

          {isAdmin ? (
            <>
              <span className="admin-chip">ADMIN</span>
              <button type="button" className="header-icon-button" onClick={logout} aria-label="Log out" title="Log out">
                <Icon name="logout" size={22} />
              </button>
            </>
          ) : (
            pathname !== '/notifications' && (
              <Link className="header-bell" to="/notifications" aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}>
                <Icon name="bell" size={26} />
                {unread > 0 && <span className="bell-count">{unread > 9 ? '9+' : unread}</span>}
              </Link>
            )
          )}
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>

      <nav className="tab-bar" aria-label="Main">
        {tabs.map((tab) => (
          <NavLink key={tab.to} to={tab.to} className="tab-link">
            <Icon name={tab.icon} size={24} />
            <span>{tab.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

/**
 * Number of unread notifications for the bell (E12 with unreadOnly; one item is enough, the answer has unreadCount).
 * Read again on every page change and when the Notifications page marks one as read.
 */
function useUnreadCount(enabled: boolean): number {
  const { pathname } = useLocation()
  const [count, setCount] = useState(0)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const again = () => setVersion((v) => v + 1)
    window.addEventListener(UNREAD_CHANGED, again)
    return () => window.removeEventListener(UNREAD_CHANGED, again)
  }, [])

  useEffect(() => {
    if (!enabled) return
    let stale = false
    api.notifications
      .list({ unreadOnly: true, pageSize: 1 })
      .then((answer) => !stale && setCount(answer.unreadCount))
      .catch(() => {}) // The header works without the number.
    return () => {
      stale = true
    }
  }, [enabled, pathname, version])

  return enabled ? count : 0
}
