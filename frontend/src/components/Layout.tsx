import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { api } from '../api/endpoints'
import { useAuth } from '../auth/useAuth'
import { UNREAD_CHANGED } from '../lib/unread'

const CAMPUS_USER_LINKS = [
  { to: '/resources', label: 'Find resources' },
  { to: '/my-reservations', label: 'My reservations' },
  { to: '/check-in', label: 'Check in' },
  { to: '/notifications', label: 'Notifications' },
]

const ADMIN_LINKS = [
  { to: '/admin/resources', label: 'Resources' },
  { to: '/admin/approvals', label: 'Approvals' },
  { to: '/admin/reports', label: 'Reports' },
  { to: '/admin/penalties', label: 'Penalties' },
]

/** Frame of every page after login: header, role-based navigation, page content. */
export function Layout() {
  const { user, logout } = useAuth()
  const isAdmin = user?.role === 'RESOURCE_ADMIN'
  const links = isAdmin ? ADMIN_LINKS : CAMPUS_USER_LINKS
  const unread = useUnreadCount(!isAdmin)

  return (
    <div className="app">
      <header className="app-header">
        <span className="brand">CampusSlot</span>
        <nav className="app-nav" aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
              {link.to === '/notifications' && unread > 0 && (
                <span className="nav-count" aria-label={`${unread} unread`}>
                  {unread}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="app-user">
          <span>{user?.fullName}</span>
          <button type="button" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

/**
 * Number of unread notifications for the menu (E12 with unreadOnly, one item is enough: the answer has unreadCount).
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
      .catch(() => {}) // The menu works without the number.
    return () => {
      stale = true
    }
  }, [enabled, pathname, version])

  return enabled ? count : 0
}
